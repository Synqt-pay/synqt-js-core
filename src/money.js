// Copyright (c) Synqt (Pty) Ltd. Licensed under the Apache License, Version 2.0 (see LICENSE).

import {SynqtArgumentError} from './errors.js';

export const DECIMAL = /^-?\d+(\.\d+)?$/;

/**
 * An amount in major units (12.34, not 1234) and its ISO 4217 currency. IDR and INR take whole numbers only.
 * `amount` is kept as decimal text such as `'1250.00'`, so it is never rounded inside the page; a number is accepted
 * and turned into text.
 */
export class Money {
    /**
     * @param {string|number} amount
     * @param {string} currencyCode
     */
    constructor(amount, currencyCode) {
        this.amount = String(amount);
        this.currencyCode = currencyCode;
        if (!DECIMAL.test(this.amount)) {
            throw new SynqtArgumentError(`amount must be a decimal number such as 1250.00, not "${this.amount}"`);
        }
        Object.freeze(this);
    }

    /** The amount without trailing zeros, such as `12.3` for `12.30`, as it goes into the Payment Web App link. */
    get plainAmount() {
        return plain(this.amount);
    }

    // shortcut: the JSON number goes through a double, exact to 15 significant digits; send raw JSON if SYNQT ever takes longer amounts.
    toJSON() {
        return {amount: Number(this.amount), currencyCode: this.currencyCode};
    }

    /** R1,250.00 for rand, "USD 1,250.00" otherwise. */
    toString() {
        return formatMoney(this.amount, this.currencyCode);
    }
}

export const plain = (amount) => (amount.includes('.') ? amount.replace(/\.?0+$/, '') : amount);

/**
 * Rand as R1,250.00; other currencies as "USD 1,250.00". Keeps extra decimals the amount really has, so nothing is
 * rounded away.
 */
export function formatMoney(amount, currencyCode) {
    const negative = amount.startsWith('-');
    const [whole, fraction = ''] = plain(negative ? amount.slice(1) : amount).split('.');
    const digits = `${negative ? '-' : ''}${whole.replace(/\B(?=(\d{3})+$)/g, ',')}.${fraction.padEnd(2, '0')}`;
    return currencyCode === 'ZAR' ? `R${digits}` : `${currencyCode} ${digits}`;
}

// The payment forms' rules, apart from any screen. A form is `{ code, name, fields, oneOfs }`. Each field is one
// payer-facing input for a text value of the payment method, keyed by its JSON path (such as `customerName.lastName`),
// with string keys for its label, hint, section and message:
// `{ path, label, kind, required, hint?, section?, minLength?, maxLength?, pattern?, invalid?, options? }`. `kind` is
// text, email, phone, number, choice, paymentOperator (the banks availablePaymentOptions returns for the method) or
// provider (the external providers of those banks). Each oneOf is a question, `{ question, choices }`, where the payer
// gives one of several details: a choice is `{ label, paths, required }`; once chosen its `required` paths must be
// filled in and its other paths are optional. The first choice is the default; other choices' fields are hidden and
// not sent.
