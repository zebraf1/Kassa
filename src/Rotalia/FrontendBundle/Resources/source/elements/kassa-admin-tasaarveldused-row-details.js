import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {RowDetailsBehavior} from './kassa-row-details-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import './kassa-confirm-button.js';

Polymer({
    _template: html`
        <style>
            main {
                padding-left: 120px;
                font-size: 13px;
            }

            main div {
                display: flex;
                flex-flow: row nowrap;
            }

            main div span:first-child {
                flex: 0 0 7em;
            }

            main div span:last-child {
                flex: 0 0 2em;
                text-align: right;
            }

            td, th {
                padding-right: 2em;
                text-align: left;
            }

            kassa-confirm-button {
                width: 10em;
            }

            [hidden] {
                display: none;
            }
        </style>

        <main hidden$='[[isHidden]]'>
            <table>
                <thead>
                <tr>
                    <th>Konvent</th>
                    <th>Puudujääk</th>
                    <th>Olek</th>
                </tr>
                </thead>
                <tbody>
                    <template is="dom-repeat" items="[[item.creditNettingRows]]" as="creditNettingRow">
                        <tr>
                            <td>[[creditNettingRow.convent]]</td>
                            <td style="text-align: right;">[[eur2str(creditNettingRow.sum)]]</td>
                            <td>[[_computeStatus(creditNettingRow.sum, creditNettingRow.nettingDone)]]</td>
                        </tr>
                    </template>
                </tbody>
            </table>
            <kassa-confirm-button hidden$="[[_isButtonHidden(conventId, item.creditNettingRows)]]" on-kassa-confirm="_confirmAction">
                [[_computeButtonText(conventId, item.creditNettingRows)]]
            </kassa-confirm-button>
        </main>
    `,
    is: "kassa-admin-tasaarveldused-row-details",
    properties: {
        name: {
            type: String,
            value: 'kassa-admin-tasaarveldused'
        },
        item: {
            type: Object
        },
        conventId: {
            type: Number
        }
    },
    behaviors: [KassaBehavior, RowDetailsBehavior],
    _computeStatus: function (sum, nettingDone) {
        let sentences;
        if (sum > 0) {
            sentences = ['Makse saamata', 'Makse saadud'];
        } else if(sum < 0) {
            sentences = ['Makse sooritamata', 'Makse sooritatud'];
        } else {
            return 'Tasaarveldus pole vajalik';
        }

        return sentences[nettingDone];
    },
    _computeButtonText: function(selectedConventId, creditNettingRows) {
        if (selectedConventId !== undefined && creditNettingRows !== undefined) {
            for (let i = 0; i < creditNettingRows.length; i++) {
                if (selectedConventId === creditNettingRows[i].conventId) {
                    if (creditNettingRows[i].nettingDone) {
                        return 'Tühista';
                    } else {
                        if (creditNettingRows[i].sum < 0) {
                            return 'Makse sooritatud';
                        } else {
                            return 'Makse saabunud';
                        }
                    }
                }
            }
        }

        return ''
    },
    _isButtonHidden: function (selectedConventId, creditNettingRows) {
        if (selectedConventId !== undefined && creditNettingRows !== undefined) {
            for (let i = 0; i < creditNettingRows.length; i++) {
                if (selectedConventId === creditNettingRows[i].conventId) {
                    return creditNettingRows[i].sum === 0;
                }
            }
        }

        return true
    },
    _confirmAction: function () {
        for (let i = 0; i < this.item.creditNettingRows.length; i++) {
            if (this.conventId === this.item.creditNettingRows[i].conventId) {
                this.fire('kassa-backend-action', {
                    action: 'doCreditNettingsPatch',
                    conventId: this.conventId,
                    creditNettingId: this.item.id,
                    creditNettingRowType: {nettingDone: 1 - this.item.creditNettingRows[i].nettingDone}
                });
                break;
            }
        }
    }
})
