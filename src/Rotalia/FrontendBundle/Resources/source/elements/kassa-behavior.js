import '@polymer/polymer/polymer-legacy.js';

/**
 * @polymerBehavior
 */
export const KassaBehavior = {
    eur2str: function (eur) {
        if (eur) {
            return eur.toFixed(2) + ' €'
        } else {
            return '0.00 €'
        }
    },

    eur2cent: function (eur) {
        if (eur) {
            return Math.round(100 * eur)
        } else {
            return 0
        }
    },

    cent2eur: function (cent) {
        return cent / 100
    },

    cent2str: function (cent) {
        return this.eur2str(this.cent2eur(cent))
    },
    isTrue: function (thing) {
        if (typeof thing === "undefined" || thing === null) {
            return false
        } else if (thing.constructor === Array && thing.length === 0) {
            return false
        } else if (thing.constructor === Object && Object.keys(thing).length === 0) {
            return false
        } else {
            return !!thing
        }
    },
    formatAmount: function (amount, amountType) {
        switch (amountType) {
            case 'PIECE':
                return amount + ' tk';
            case 'LITRE':
                return amount + ' l';
            case 'CENTI_LITRE':
                return amount + ' cl';
            case 'KG':
                if (amount < 1) {
                    return amount * 1000 + ' g'
                } else {
                    return amount + ' kg'
                }
            default:
                return '';
        }
    },
    /***
     *
     * @param items - array of items
     * @param mapping - {key: [items, field]}
     */
    mapIdsToValues: function (items, mapping) {

        const newItems = [];

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const newItem = {};

            for (let key in item) {
                if (item.hasOwnProperty(key)) {
                    newItem[key] = item[key];
                    if (mapping.hasOwnProperty(key)) {
                        // Strip Id from or add Name to end of key
                        // This ensures Id and name are both available on the object
                        const newKey = key.endsWith('Id') ? key.slice(0, -2) : `${key}Name`;
                        newItem[newKey] = this.mapIdToValue(item[key], mapping[key][0], mapping[key][1]);
                    }
                }
            }

            newItems.push(newItem)
        }

        return newItems;
    },
    mapIdToValue: function (id, items, key) {
        for (let i = 0; i < items.length; i++) {
            if (items[i].id === id) {
                if (key === null) {
                    return items[i]
                } else {
                    return items[i][key]
                }
            }
        }
        return ''
    },
    pickProperties: function (object, keys, newKeys) {

        if (newKeys === undefined) {
            newKeys = keys;
        }

        const newObject = {};
        for (let i = 0; i < keys.length; i++) {
            newObject[newKeys[i]] = object[keys[i]];
        }
        return newObject;
    },
    hasRights: function (member, role, conventId) {
        if (this.isTrue(member) && this.isTrue(conventId)) {

            if ((role === 'ROLE_ADMIN') && (member.conventId !== conventId) && (member.roles.indexOf('ROLE_SUPER_ADMIN') < 0)) {
                return false;
            }
            return member.roles.indexOf(role) >= 0;
        }
        return false;
    }
};
