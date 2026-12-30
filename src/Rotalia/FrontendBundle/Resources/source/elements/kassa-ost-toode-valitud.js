import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-icon-button/paper-icon-button.js';
import './kassa-icons.js';
import './kassa-material.js';

Polymer({
    _template: html`
        <style>
            [data-invisible] {
                visibility: hidden;
            }

            span {
                display: block;
                flex: 0 0 auto;
                text-align: right;
            }

            span:first-child {
                flex: 1 0 auto;
                text-align: left;
            }

            div {
                flex: 0 0 auto;
                display: flex;
            }

            div span:last-child {
                padding-left: 0.8em;
            }

        </style>

        <kassa-material direction="horizontal">
            <paper-icon-button icon="kassa:clear" data-invisible$="[[fixed]]"></paper-icon-button>
            <span class="name">[[product.name]]</span>
            <div class="row-break">
                <span>[[product.count]] &times; [[formatAmount(product.amount, product.amountType)]]</span>
                <span>[[_computePrice(product.count, product.price)]]</span>
            </div>
        </kassa-material>
    `,
    is: "kassa-ost-valitud-toode",
    properties: {
        product: {
            type: Object
        },
        fixed: {
            type: Boolean,
            value: false
        }
    },
    behaviors: [KassaBehavior],
    _computePrice: function (count, price) {
        // Üksiku toote hind
        return this.eur2str(count * price);
    }
})
