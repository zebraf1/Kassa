import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-material/paper-material.js';
import './kassa-material.js';

Polymer({
    _template: html`
        <style>
            kassa-material {
                cursor: pointer;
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

        </style>

        <kassa-material direction="horizontal">
            <span>[[product.name]]</span>
            <span class="row-break">[[formatAmount(product.amount, product.amountType)]]</span>
            <span class="row-break">[[eur2str(product.price)]]</span>
        </kassa-material>
    `,
    is: "kassa-ost-toode",
    properties: {
        product: {
            type: Object
        }
    },
    behaviors: [KassaBehavior]
})
