// Copyright (c) Synqt (Pty) Ltd. Licensed under the Apache License, Version 2.0 (see LICENSE).

import {SynqtAPIError} from './errors.js';
import {DECIMAL, Money} from './money.js';

// Loose JSON reading: a missing, null or empty value reads as undefined rather than failing.

/** The value as text, or undefined when it is missing, null, empty or not a scalar. */
export function jsonText(value) {
    if (typeof value === 'string') return value === '' ? undefined : value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    return undefined;
}

export const obj = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : undefined);
export const objects = (value) => (Array.isArray(value) ? value.filter(obj) : []);

export function decode(body) {
    try {
        return JSON.parse(body);
    } catch {
        return undefined;
    }
}

/** SYNQT error bodies, as a list or a single object. attrValue is dropped on purpose. */
export function parseErrors(body) {
    const json = decode(body);
    const items = Array.isArray(json) ? objects(json) : [obj(json)].filter(Boolean);
    return items.flatMap((item) => {
        const code = jsonText(item.code);
        return code ? [{code, field: jsonText(item.attrCode), description: jsonText(item.description)}] : [];
    });
}

/** After a 409, the payin `existing` must be the same payment being retried, not an earlier attempt with another method. */
export function requireSameMethod(existing, requested) {
    const used = jsonText(obj(obj(decode(existing))?.paymentMethodResponse)?.paymentMethodCode);
    if (used === undefined || used === requested) return;
    // The description is for developers; the sheet shows its own translatable message for this code.
    throw new SynqtAPIError(409, [
        {
            code: 'PAYIN_ALREADY_STARTED',
            description: `This payin was already started with ${used}. Start a new payin to pay another way.`
        },
    ]);
}

/**
 * What happened when a payin was created. Not proof of payment: check `payin.status()` (and your backend) for that.
 * - `{ type: 'redirect', httpMethod, url, formData }`: send the payer to `url`. GET: open it. POST: submit a form to it
 *   with one field per `formData` entry.
 * - `{ type: 'instructions', paymentMethod, nextStep }`: the payer finishes elsewhere. `paymentMethod` is SYNQT's
 *   `paymentMethodResponse` as sent; `nextStep` gathers what to show. The payment sheet already shows it.
 */
export function parseCreatePayin(body) {
    const response = obj(JSON.parse(body)) ?? {};
    const redirect = obj(response.redirectTo);
    const url = jsonText(redirect?.url);
    if (redirect && url) {
        const form = obj(decode(jsonText(redirect.data) ?? '')) ?? {};
        return {
            type: 'redirect',
            httpMethod: jsonText(redirect.method) ?? 'GET',
            url,
            formData: Object.fromEntries(Object.entries(form).map(([key, value]) => [key, jsonText(value) ?? ''])),
        };
    }
    const methodResponse = obj(response.paymentMethodResponse) ?? {};
    return {type: 'instructions', paymentMethod: methodResponse, nextStep: parseNextStep(methodResponse)};
}

// Every deep link field in the spec; a method returns at most one.
export const APP_LINK_FIELDS = ['deepLink', 'zapperQrDeepLink', 'snapscanQrDeepLink', 'upiQrDeepLink', 'payMeDeepLink'];

/**
 * What the payer does next, from whichever of these fields the method returned. On this device, open `appLink`; from
 * another phone, scan the image at `qrCodeImageURL` (a temporary link) or a QR code you draw from `qrCodeData`.
 * `amountToPay`, if set, is what the payer must pay exactly instead of the requested amount. `expiresAt` is ISO 8601.
 * `payInto` is, for OFFLINE, the account the payer transfers to from their own banking app, quoting `reference`.
 */
export function parseNextStep(response) {
    return {
        appLink: APP_LINK_FIELDS.map((fieldName) => jsonText(response[fieldName])).find(Boolean),
        qrCodeImageURL: jsonText(response.qrCode),
        qrCodeData: jsonText(response.qrRawData),
        amountToPay: parseMoney(response.moneyRequired),
        reference: jsonText(response.reference),
        expiresAt: jsonText(response.expireAt),
        // shortcut: OFFLINE only, as some methods' `account` is the payer's own; add others (such as VAPAY) once checked.
        payInto: jsonText(response.paymentMethodCode) === 'OFFLINE' ? obj(response.account) : undefined,
    };
}

export const STATUSES = ['PROCESSING', 'SUCCESS', 'FAILED', 'REFUSED'];

/**
 * A payin's state from GET /payins/{id}. `status` is PROCESSING, SUCCESS, FAILED, REFUSED, or UNKNOWN for one this SDK
 * version does not know (treat it like PROCESSING). `isFinal` is true for SUCCESS, FAILED and REFUSED.
 */
export function parsePayinStatus(response) {
    const process = obj(response.process) ?? {};
    const failure = obj(process.failureReasons);
    const code = jsonText(failure?.failureReasonCode);
    const status = STATUSES.includes(process.status) ? process.status : 'UNKNOWN';
    return {
        status,
        isFinal: status !== 'PROCESSING' && status !== 'UNKNOWN',
        requested: parseMoney(obj(response.paymentRequested)?.money),
        fee: parseMoney(response.fee),
        isTest: process.isTest === true || jsonText(process.isTest) === 'true',
        failureReason: code && {
            code,
            message: jsonText(failure.message),
            failedAt: jsonText(failure.failedAt),
        },
        paymentMethod: obj(response.paymentMethodResponse),
        createdAt: jsonText(process.createdAt),
        processedAt: jsonText(process.processedAt),
    };
}

/**
 * A method SYNQT offers this merchant: `code`, `operators` (its banks or providers) and `segmentCode`.
 */
export function parsePaymentOptions(response) {
    return objects(response.data).flatMap((method) => {
        const code = jsonText(method.paymentMethodCode);
        if (!code) return [];
        return [{code, operators: parseOperators(method.paymentOperators), segmentCode: jsonText(method.segmentCode)}];
    });
}

/**
 * Banks and providers, `{ code, name, externalProviders: [{ code, name }] }`: send `code`, show `name`. Entries without
 * a code are skipped, a missing name shows the code.
 */
export function parseOperators(list) {
    return objects(list).flatMap((op) => {
        const code = jsonText(op.code);
        if (!code) return [];
        const externalProviders = objects(obj(op.externalProviders)?.providers).flatMap((provider) => {
            const pc = jsonText(provider.code);
            return pc ? [{code: pc, name: jsonText(provider.name) ?? pc}] : [];
        });
        return [{code, name: jsonText(op.name) ?? code, externalProviders}];
    });
}

export function parseMoney(money) {
    const amount = jsonText(obj(money)?.amount);
    if (!amount || !DECIMAL.test(amount)) return undefined;
    return new Money(amount, jsonText(money.currencyCode) ?? '');
}
