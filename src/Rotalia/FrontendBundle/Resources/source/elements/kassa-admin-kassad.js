import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-dialog/paper-dialog.js';
import '@polymer/paper-button/paper-button.js';
import './kassa-table.js';
import './kassa-confirm-button.js';
import './kassa-material.js';

Polymer({
    _template: html`
        <style>
        </style>
        <kassa-table items="[[pointOfSales]]" dialog="[[dialog]]" convent-id="[[conventId]]"
                     scroll-target="[[scrollTarget]]"
                     add-func="doPointOfSalesPost" edit-func="doPointOfSalesPatch" delete-func="doPointOfSalesDelete">
            <vaadin-grid-column flex-grow="0" width="3em">
                <template class="header"><span style="text-align: right;">Id</span></template>
                <template>
                    <span style="text-align: right;">[[item.id]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="10" filter-by="name">
                <template class="header">
                    <vaadin-grid-filter path="name" value="{{_nameFilter}}">
                        <paper-input label="Müügipunkt" value="{{_nameFilter}}" slot="filter" no-label-float></paper-input>
                    </vaadin-grid-filter>
                </template>
                <template>
                    <span>[[item.name]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column>
                <template class="header">Konvent</template>
                <template>
                    <span>[[item.convent]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column>
                <template class="header">Looja</template>
                <template>
                    <span>[[item.createdBy]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column>
                <template class="header">Loodud</template>
                <template>
                    <span>[[item.createdAt]]</span>
                </template>
            </vaadin-grid-column>
        </kassa-table>

        <paper-dialog id="dialog" modal style="max-width: 350px">
            <kassa-material direction="vertical">
                <paper-input data-field="name" label="Nimi" type="text"></paper-input>
            </kassa-material>
            <div class="buttons">
                <paper-button dialog-dismiss raised disabled="[[_isRequestLoading]]">Sulge</paper-button>
                <kassa-confirm-button style="margin-right: 16px" confirmed="{{_isRequestLoading}}">Salvesta</kassa-confirm-button>
            </div>
        </paper-dialog>
    `,
    is: "kassa-admin-kassad",
    properties: {
        pointOfSales: {
            type: Array
        },
        dialog: {
            type: Node
        },
        conventId: {
            type: Number
        }
    },
    behaviors: [PageBehavior, KassaBehavior],
    ready: function () {
        this.set('dialog', this.$.dialog);
    },
    setUp: function () {
        this.fire('kassa-backend-action', {action: 'doPointOfSalesGet', onSuccess: function () {
            this.fire('kassa-page-ready', {page: this})
        }.bind(this)});
    }
})
