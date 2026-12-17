// Copyright (c) Synqt (Pty) Ltd. Licensed under the Apache License, Version 2.0 (see LICENSE).


/**
 * SYNQT refused a request. `errors` holds its reasons (for 406, the business errors such as INVALID_PHONE_NUMBER),
 * each `{ code, field, description }`, where `field` names the input it is about (SYNQT's attrCode). The raw response
 * is not kept: SYNQT echoes what the payer typed in it, which must not reach logs.
 */
export class SynqtAPIError extends Error {
    /**
     * @param {number} httpCode
     * @param {{code: string, field?: string, description?: string}[]} errors
     */
    constructor(httpCode, errors = []) {
        super(`SYNQT HTTP ${httpCode}` + (errors.length ? ': ' + errors.map((error) => error.code + (error.field ? ` (${error.field})` : '')).join(', ') : ''));
        this.name = 'SynqtAPIError';
        this.httpCode = httpCode;
        this.errors = errors;
    }
}

/**
 * The page passed something the SDK cannot send: a malformed payin ID or amount, an unknown method code, or a payment
 * method missing a field it needs (`path` names it).
 */
export class SynqtArgumentError extends Error {
    /**
     * @param {string} message
     * @param {string} [path]
     */
    constructor(message, path) {
        super(message);
        this.name = 'SynqtArgumentError';
        this.path = path;
    }
}
