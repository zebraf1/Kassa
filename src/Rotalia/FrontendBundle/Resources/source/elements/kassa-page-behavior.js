import '@polymer/polymer/polymer-legacy.js';
import {dom} from '@polymer/polymer/lib/legacy/polymer.dom.js';

/**
 * @polymerBehavior
 */
export const PageBehaviorImpl = {

    properties: {
        pageActive: {
            type: Boolean,
            value: false,
            readOnly: true
        },
        productAmountTypeNames: {
            type: Array,
            readOnly: true,
            value: function () {
                return [
                    {label: 'Tükk', value: 'PIECE'},
                    {label: 'Liiter', value: 'LITRE'},
                    {label: 'cl', value: 'CENTI_LITRE'},
                    {label: 'Kg', value: 'KG'}
                ]
            }
        },
        scrollTarget: {
            type: HTMLElement
        }
    },
    attached: function () {
        //Väike fix, dialoogid ja toast jäävad muidu varju
        const body = document.querySelector('body');
        const elements = dom(this.root).querySelectorAll('paper-dialog');
        for (let i = 0; i < elements.length; i++) {
            body.appendChild(elements[i]);
        }
    },
    sharedSetUp: function () {
        this.async(function() {
            this.fire('kassa-page-loading');
            this._setPageActive(true);
            this.setUp();
        }.bind(this), 1);
    },
    sharedCleanUp: function () {
        this.async(function() {
            this.cleanUp();
            this._setPageActive(false);
        }.bind(this), 1);
    },
    setScrollTarget: function (scrollTarget) {
        this.set('scrollTarget', scrollTarget);
    },
    //Methods to be overridden by implementing elements
    setUp: function () {
    },
    cleanUp: function () {
    }
};

/**
 * @polymerBehavior
 */
export const PageBehavior = [PageBehaviorImpl]
