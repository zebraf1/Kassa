import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-toggle-button/paper-toggle-button.js';
import './kassa-table.js';
import './kassa-material.js';

Polymer({
    _template: html`
        <style>
            kassa-material {
                margin-bottom: 1em;
            }
        </style>

        <kassa-material direction="horizontal">
            <paper-toggle-button checked="{{isActive}}">Aktiivsed kasutajad</paper-toggle-button>
        </kassa-material>

        <kassa-table items="[[_filterMembers(members)]]" scroll-target="[[scrollTarget]]">
            <vaadin-grid-column flex-grow="0" width="3em">
                <template class="header"><span style="text-align: right;">Id</span></template>
                <template>
                    <span style="text-align: right;">[[item.id]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="1">
                <template class="header">
                    <vaadin-grid-filter path="name" value="{{_nameFilter}}">
                        <paper-input label="Kasutaja" value="{{_nameFilter}}" slot="filter" no-label-float></paper-input>
                    </vaadin-grid-filter>
                </template>
                <template>
                    <span>[[item.name]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column  flex-grow="0">
                <template class="header">
                    <vaadin-grid-sorter path="creditBalance" direction="asc"><span style="text-align: right;">Krediit</span></vaadin-grid-sorter>
                </template>
                <template>
                    <span style="text-align: right;">[[eur2str(item.creditBalance)]]</span>
                </template>
            </vaadin-grid-column>
        </kassa-table>
    `,
    is: "kassa-admin-kasutajad",
    properties: {
        members: {
            type: Array,
            value: []
        },
        isActive: {
            type: Boolean,
            value: true
        },
        conventId: {
            type: Number
        }
    },
    behaviors: [PageBehavior, KassaBehavior],
    observers: ['_loadMembers(pageActive, conventId, isActive)'],
    _loadMembers: function (pageActive, conventId, isActive) {
        if (pageActive) {
            this.fire('kassa-page-loading');
            this.cleanUp();
            this.fire('kassa-backend-action', {
                action: 'doMembersGet',
                conventId: conventId,
                isActive: isActive,
                onSuccess: function () {
                    this.fire('kassa-page-ready', {page: this})
                }.bind(this)
            });
        }
    },
    _filterMembers: function (members) {
        return members.filter(member => member.creditBalance !== 0);
    }
})
