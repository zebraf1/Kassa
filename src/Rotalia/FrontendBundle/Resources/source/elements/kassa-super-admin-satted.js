import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-input/paper-input.js';
import './kassa-confirm-button.js';
import './kassa-material.js';
import './kassa-confirm-button.js';

Polymer({
    _template: html`
        <style>
            td {
                padding-right: 1em;
            }

        </style>

        <!-- credit limit -->
        <kassa-material direction="vertical">
            <h2>Krediidi limiidid</h2>
            <table>
                <tbody>
                    <template is="dom-repeat" items="{{creditLimits}}">
                        <tr>
                            <td>[[item.statusName]]</td>
                            <td>
                                <paper-input value="{{item.creditLimit}}" type="number" step="0.01" no-label-float
                                             style="width: 4em" disabled="[[creditLimitLoading]]">
                                    <div slot="suffix">€</div>
                                </paper-input>
                            </td>
                        </tr>
                    </template>
                </tbody>
            </table>
            <kassa-confirm-button id="creditLimitButton" confirmed="{{creditLimitLoading}}"
                                  on-kassa-confirm="_saveCreditLimits">Salvesta</kassa-confirm-button>
        </kassa-material>
    `,
    is: "kassa-super-admin-satted",
    properties: {
        creditLimits: {
            type: Array
        }
    },
    behaviors: [PageBehavior, KassaBehavior],
    setUp: function () {
        this.fire('kassa-backend-action', {action: 'doCreditLimitsGet', onSuccess: function () {
            this.fire('kassa-page-ready', {page: this})
        }.bind(this)});
    },
    _saveCreditLimits: function () {
        this.fire('kassa-backend-action', {
            action: 'doCreditLimitsPatch',
            creditLimits: this.creditLimits,
            onSuccess: function () {
                this.$.creditLimitButton.reset();
        }.bind(this)});
    }
})
