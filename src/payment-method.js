// Copyright (c) Synqt (Pty) Ltd. Licensed under the Apache License, Version 2.0 (see LICENSE).

import {SynqtArgumentError} from './errors.js';
import {paymentMethodRules} from './payment-method-rules.js';

export const get = (object, path) => path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);

/**
 * Throws `SynqtArgumentError` when `method` is not a payment method SYNQT takes: an unknown `paymentMethodCode`, a
 * field the method does not have, or a missing field it needs. Unset (null or undefined) fields count as missing.
 */
export function validatePaymentMethod(method) {
    const code = method?.paymentMethodCode;
    const rules = paymentMethodRules[code];
    if (!rules) throw new SynqtArgumentError(`Unknown paymentMethodCode ${code}`);
    const walk = (object, prefix) => {
        for (const [key, value] of Object.entries(object)) {
            if (value == null || (!prefix && key === 'paymentMethodCode')) continue;
            const path = prefix + key;
            if (!rules.allowed.includes(path)) throw new SynqtArgumentError(`${code} does not take ${path}`, path);
            if (typeof value === 'object' && !Array.isArray(value)) walk(value, path + '.');
        }
    };
    walk(method, '');
    for (const path of rules.required) {
        const parent = path.includes('.') ? path.slice(0, path.lastIndexOf('.')) : '';
        if ((parent === '' || get(method, parent) != null) && get(method, path) == null) {
            throw new SynqtArgumentError(`${code} needs ${path}`, path);
        }
    }
}

// The sheet's line icons and the Synqt wordmark. Icon paths are Phosphor Icons, Regular weight (@phosphor-icons/core
// 2.1.1, MIT licence, see THIRD_PARTY_NOTICES.md), on Phosphor's 256 by 256 grid; the wordmark paths and offsets are
// the master artwork. Never redraw them.
