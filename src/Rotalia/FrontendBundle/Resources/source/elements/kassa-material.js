import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';

Polymer({
    _template: html`
        <style>
            :host {
                display: block;
            }

            main {
                margin: 0;
            }

            main:not([flat]) {
                padding: 1em;
                box-shadow: 0 2px 2px 0 rgba(0, 0, 0, 0.14),
                0 1px 5px 0 rgba(0, 0, 0, 0.12),
                0 3px 1px -2px rgba(0, 0, 0, 0.2);
            }

            main.border:not([flat]) {
                border: 1px solid rgba(0, 0, 0, 0.14);
            }

            main.horizontal {
                display: flex;
                justify-content: flex-start;
                flex-direction: row;
                flex-wrap: wrap;
                align-items: center;
            }

            main.vertical {
                display: flex;
                justify-content: flex-start;
                flex-direction: column;
                flex-wrap: nowrap;
                align-items: flex-start;
            }

            main ::slotted(.row-break) {
                margin-left: auto;
                padding-left: 0.8em;
            }


        </style>

        <main flat$="[[flat]]">
            <slot></slot>
        </main>
    `,
    is: "kassa-material",
    properties: {
        direction: {
            type: String,
            observer: '_directionChanged'
        },
        flat: {
            type: Boolean,
            value: false
        }
    },
    behaviors: [KassaBehavior],
    ready: function () {
        // Opera mini has no box shadow
        const isOperaMini = (navigator.userAgent.indexOf('Opera Mini') > -1) || Object.prototype.toString.call(window.operamini) === '[object OperaMini]';
        const isOpera = !!window.opera || /opera|opr/i.test(navigator.userAgent);
        if (isOpera || isOperaMini) {
            this.$$('main').classList.add('border');
        }
    },
    _directionChanged: function (newDirection) {
        if ((newDirection === 'vertical' || newDirection === 'horizontal')) {
            this.$$('main').className = newDirection;
        } else {
            console.error(newDirection);
        }
    }
})
