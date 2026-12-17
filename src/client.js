// Copyright (c) Synqt (Pty) Ltd. Licensed under the Apache License, Version 2.0 (see LICENSE).

import {SynqtAPIError, SynqtArgumentError} from './errors.js';
import {parseCreatePayin, parseErrors, parseOperators, parsePayinStatus, parsePaymentOptions, requireSameMethod} from './parse.js';
import {validatePaymentMethod} from './payment-method.js';

/** As Java's URLEncoder leaves them: letters, digits and `-._*`. */
export const enc = (value) => encodeURIComponent(value).replace(/[!'()~]/g, (character) => '%' + character.charCodeAt(0).toString(16).toUpperCase());

/** Where each SYNQT environment lives. The base URLs are public for backend calls such as minting tokens. */
export const environments = Object.freeze({
    sandbox: {apiBaseURL: 'https://api.sandbox.synqt.io', paymentAppBaseURL: 'https://payment.sandbox.synqt.io/'},
    /** SYNQT internal development platform. Not for merchants. */
    stable: {apiBaseURL: 'https://api.stable.aopay.io', paymentAppBaseURL: 'https://payment.stable.aopay.io/'},
    live: {apiBaseURL: 'https://api.synqt.io', paymentAppBaseURL: 'https://payment.synqt.io/'},
});

export const PAYIN_ID = /^[A-Za-z0-9_-]+$/;

/**
 * One order's payin, from `synqt.payin()`. Holds the token, ID, amount and URLs so each call needs only what is new.
 * Calls throw `SynqtAPIError` when SYNQT refuses them, and fetch's `TypeError` (or a `TimeoutError` after 30 seconds)
 * when it cannot be reached.
 */
export class Payin {
    constructor(synqt, {token, id, money, returnURL, callbackURL}) {
        this._synqt = synqt;
        this._token = token;
        /** The order's payin ID. */
        this.id = id;
        /** The order's amount, a `Money`. */
        this.money = money;
        this.returnURL = returnURL;
        this.callbackURL = callbackURL;
    }

    /**
     * Creates the payin with a payment method you built yourself, a plain object such as
     * `{ paymentMethodCode: 'CAPITEC_PAY', phoneNumber: '0821234567', customerName: { lastName: 'Doe' } }`. `customerIP`
     * is checked against the merchant's IP allow and deny lists, so pass the payer's real IP if you have it. A retry
     * after a network failure is safe: if SYNQT already accepted this payin ID, the existing payin is fetched instead.
     * If that payin was made with a different method, this throws `SynqtAPIError` (409, PAYIN_ALREADY_STARTED): start a
     * new payin to pay another way.
     *
     * Throws `SynqtArgumentError` before sending if the method code is unknown, or the object lacks a field the method
     * needs or has one it does not take.
     */
    async create(paymentMethod, {customerIP} = {}) {
        validatePaymentMethod(paymentMethod);
        const body = {
            paymentRequested: {money: this.money},
            paymentMethod,
            returnUrl: this.returnURL,
            callbackUrl: this.callbackURL,
            customerIp: customerIP,
        };
        let data;
        try {
            data = await this._call('POST', `/payins/${this.id}`, body);
        } catch (error) {
            if (!(error instanceof SynqtAPIError) || error.httpCode !== 409) throw error;
            data = await this._call('GET', `/payins/${this.id}`);
            requireSameMethod(data, paymentMethod.paymentMethodCode);
        }
        return parseCreatePayin(data);
    }

    /** Methods, banks and providers SYNQT offers this merchant for `money`. Send the same `segmentCode` when paying. */
    async availablePaymentOptions({segmentCode} = {}) {
        const data = await this._call('POST', '/payins/!availablePaymentOptions', {money: this.money, segmentCode});
        return parsePaymentOptions(JSON.parse(data) ?? {});
    }

    /**
     * For display only. Fulfil orders from your backend's own status check, never from this. Before a payment is sent,
     * SYNQT answers HTTP 410.
     */
    async status() {
        return parsePayinStatus(JSON.parse(await this._call('GET', `/payins/${this.id}`)) ?? {});
    }

    /** The payer's bank or UTR reference, for methods that need it. The token must allow `POST /payins/{id}/!setExternalReference`. */
    async setExternalReference(reference) {
        if (typeof reference !== 'string' || reference.length < 1 || reference.length > 512) {
            throw new SynqtArgumentError('reference must be 1 to 512 characters');
        }
        await this._call('POST', `/payins/${this.id}/!setExternalReference`, {reference});
    }

    /**
     * Link to SYNQT's hosted Payment Web App for this payin. `paymentMethodCode` opens it on that method (one
     * `availablePaymentOptions` returns) while still letting the payer pick another. `prefill` takes the Payment Web
     * App's own parameter names, such as `phoneNumber` or `emailAddress`, and the payer can still change them. `extra`
     * adds any other parameter as given, after these.
     * @param {{merchantCode: string, paymentMethodCode?: string, prefill?: Record<string, string>, extra?: Record<string, string>}} p
     */
    paymentAppURL({merchantCode, paymentMethodCode, prefill = {}, extra = {}}) {
        const params = [
            ['merchantCode', merchantCode],
            ['idPayin', this.id],
            ['token', this._token],
            ['amount', this.money.plainAmount],
            ['currencyCode', this.money.currencyCode],
            ['callbackUrl', this.callbackURL],
            ['returnUrl', this.returnURL],
            ...(paymentMethodCode ? [['paymentMethodCode', paymentMethodCode], ['optionsAvailable', 'true']] : []),
            ...Object.entries(prefill),
            ...(Object.keys(prefill).length ? [['allowCustomerDataChange', 'true']] : []),
            ...Object.entries(extra),
        ];
        return this._synqt.paymentAppBaseURL + '?' + params.map(([key, value]) => `${enc(key)}=${enc(value)}`).join('&');
    }

    _call(method, path, body) {
        return this._synqt.call(method, path, this._token, body);
    }
    }

/**
 * Entry point of the SYNQT payins SDK. Create one per environment, then one `Payin` per order:
 *
 * ```js
 * const payin = new Synqt('sandbox').payin({ token, payinID, money: new Money('100.00', 'ZAR'), returnURL, callbackURL });
 * const result = await payin.presentPaymentSheet({ paymentMethodCode: 'CAPITEC_PAY' });
 * ```
 *
 * The token is minted per order by YOUR backend (POST /auth-tokens-by-action, action PAYIN_CREATE, with `money` set).
 * The merchant private key and Secret key must never reach the browser. A payment is only paid when your backend's own
 * GET /payins/{id} says SUCCESS; nothing the page sees is proof.
 */
export class Synqt {
    /**
     * @param {'sandbox'|'live'|'stable'} environment
     * @param {{fetch?: typeof fetch}} [options] `fetch` replaces the browser's, for example to send calls through your
     *   own backend or to add timeouts and logging.
     */
    constructor(environment, {fetch = globalThis.fetch.bind(globalThis)} = {}) {
        if (!environments[environment]) throw new SynqtArgumentError(`environment must be sandbox, live or stable, not ${environment}`);
        this.environment = environment;
        this._fetch = fetch;
    }

    get apiBaseURL() {
        return environments[this.environment].apiBaseURL;
    }

    get paymentAppBaseURL() {
        return environments[this.environment].paymentAppBaseURL;
    }

    /**
     * One order's payin. `payinID` is your own ID for it (letters, digits, `_` and `-`, at most 250) and must match the
     * token. `returnURL` must be https: the Payment Web App rejects other schemes. Makes no network call. Throws
     * `SynqtArgumentError` for a malformed ID or a returnURL that is not https.
     * @param {{token: string, payinID: string, money: Money, returnURL: string, callbackURL: string}} p
     */
    payin({token, payinID, money, returnURL, callbackURL}) {
        if (typeof payinID !== 'string' || payinID.length > 250 || !PAYIN_ID.test(payinID)) {
            throw new SynqtArgumentError('payinID must match ^[A-Za-z0-9_-]+$, max 250');
        }
        let https = false;
        try {
            https = new URL(returnURL).protocol === 'https:';
        } catch {
            // not a URL at all
        }
        if (!https) throw new SynqtArgumentError('returnURL must be an https URL');
        return new Payin(this, {token, id: payinID, money, returnURL, callbackURL});
    }

    /**
     * Every bank and provider SYNQT knows, with the providers behind each. SYNQT may add codes at any time, so treat
     * unknown ones as normal. For what this merchant can use on a payin, use `payin.availablePaymentOptions()` instead.
     *
     * `token` must allow `GET /payment-operators`. PAYIN_CREATE tokens do not, so mint one on your backend with
     * `POST /auth-tokens` and that operation.
     */
    async paymentOperators({token}) {
        return parseOperators(JSON.parse(await this.call('GET', '/payment-operators', token))?.data);
    }

    async call(method, path, token, body) {
        const response = await this._fetch(this.apiBaseURL + path, {
            method,
            headers: {
                Accept: 'application/json',
                'X-API-Version': '2', // a missing header gives 404, not 400
                Authorization: `Bearer ${token}`,
                ...(body === undefined ? {} : {'Content-Type': 'application/json'}),
            },
            body: body === undefined ? undefined : JSON.stringify(body),
            cache: 'no-store', // a payin's status changes, so a cached reply would be wrong
            signal: AbortSignal.timeout(30_000),
        });
        const data = await response.text();
        // The body is parsed into codes here and then dropped: 406 attrValue echoes what the payer typed.
        if (!response.ok) throw new SynqtAPIError(response.status, parseErrors(data));
        return data;
    }
}
