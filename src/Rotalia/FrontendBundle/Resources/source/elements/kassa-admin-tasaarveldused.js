import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import './kassa-table.js';

Polymer({
    _template: html`
        <kassa-table items="[[creditNettings]]" scroll-target="[[scrollTarget]]" convent-id="[[conventId]]"
                     row-details-name="kassa-admin-tasaarveldused">
            <vaadin-grid-column flex-grow="0" width="3em">
                <template class="header"><span style="text-align: right;">Id</span></template>
                <template>
                    <span style="text-align: right;">[[item.id]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column  flex-grow="1">
                <template class="header">Olek</template>
                <template>
                    <span>[[_computeStatus(item)]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column  flex-grow="0" width="150px">
                <template class="header">Aeg</template>
                <template>
                    <span>[[item.createdAt]]</span>
                </template>
            </vaadin-grid-column>
        </kassa-table>
    `,
    is: "kassa-admin-tasaarveldused",
    properties: {
        conventId: {
            type: Number
        },
        creditNettings: {
            type: Array,
            value: []
        }
    },
    behaviors: [PageBehavior, KassaBehavior],
    setUp: function () {
        this.fire('kassa-backend-action', {action: 'doCreditNettingsGet',
            onSuccess: function () {
                this.fire('kassa-page-ready', {page: this})
            }.bind(this)
        });
    },
    _computeStatus: function (creditNetting) {
        let isDone = true;
        if (this.isTrue(creditNetting)) {
            for (let i=0; i<creditNetting.creditNettingRows.length; i++) {
                if (creditNetting.creditNettingRows[i].nettingDone === 0) {
                    isDone = false;
                }
            }
        }

        if (isDone) {
            return 'Makstud';
        } else {
            return 'Ootel';
        }
    }
})
