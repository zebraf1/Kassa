import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-dialog/paper-dialog.js';
import '@polymer/paper-input/paper-input.js';
import '@polymer/paper-button/paper-button.js';
import './kassa-confirm-button.js';
import './kassa-table.js';
import './kassa-material.js';

Polymer({
    _template: html`
        <kassa-material direction="horizontal">
            <paper-button on-click="_confirmResetSeq" raised style="margin-left: auto; background: #d32f2f; color: white;">
                Lähtesta järjekord
            </paper-button>
        </kassa-material>

        <paper-dialog id="resetSeqDialog" modal style="max-width: 400px">
            <kassa-material direction="vertical">
                <h3 style="margin-top: 0">Hoiatus</h3>
                <p>Kõikide tootegruppide järjekord seatakse väärtusele 99. Kas oled kindel?</p>
            </kassa-material>
            <div class="buttons">
                <paper-button dialog-dismiss raised>Tühista</paper-button>
                <paper-button on-click="_resetSeq" raised style="background: #d32f2f; color: white;">Lähtesta</paper-button>
            </div>
        </paper-dialog>

        <kassa-table items="[[productGroups]]" edit-func="doProductGroupsPatch" add-func="doProductGroupsPost"
                     dialog="[[dialog]]"
                     scroll-target="[[scrollTarget]]">
            <vaadin-grid-column flex-grow="0" width="3em">
                <template class="header"><span style="text-align: right;">Id</span></template>
                <template>
                    <span style="text-align: right;">[[item.id]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="1">
                <template class="header">
                    <vaadin-grid-filter path="name" value="{{_nameFilter}}">
                        <paper-input label="Tootegrupp" value="{{_nameFilter}}" slot="filter" no-label-float></paper-input>
                    </vaadin-grid-filter>
                </template>
                <template>
                    <span>[[item.name]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column  flex-grow="0">
                <template class="header"><span style="text-align: right;">Järjekord</span></template>
                <template>
                    <span style="text-align: right;">[[item.seq]]</span>
                </template>
            </vaadin-grid-column>
        </kassa-table>

        <paper-dialog id="productGroupsDialog" modal style="max-width: 350px">
            <kassa-material direction="vertical">
                <paper-input data-field="name" label="Nimi" type="text"></paper-input>
                <paper-input data-field="seq" label="Järjekord" type="number" min="0"></paper-input>
            </kassa-material>
            <div class="buttons">
                <paper-button dialog-dismiss raised disabled="[[_isRequestLoading]]">Sulge</paper-button>
                <kassa-confirm-button style="margin-right: 16px" confirmed="{{_isRequestLoading}}">Salvesta</kassa-confirm-button>
            </div>
        </paper-dialog>
    `,
    is: "kassa-admin-tootegrupid",
    properties: {
        productGroups: {
            type: Array
        },
        dialog: {
            type: Node
        }
    },
    behaviors: [PageBehavior, KassaBehavior],
    ready: function () {
        this.set('dialog', this.$.productGroupsDialog);
    },
    setUp: function () {
        this.fire('kassa-backend-action', {action: 'doProductGroupsGet',
            onSuccess: function () {
                this.fire('kassa-page-ready', {page: this})
            }.bind(this)
        });
    },
    _confirmResetSeq: function () {
        this.$.resetSeqDialog.open();
    },
    _resetSeq: function () {
        this.$.resetSeqDialog.close();
        this.fire('kassa-backend-action', {
            action: 'doProductGroupsResetSeq',
            onSuccess: function () {
                this.setUp();
            }.bind(this)
        });
    }
})
