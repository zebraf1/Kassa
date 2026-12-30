import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-icon-button/paper-icon-button.js';
import '@polymer/paper-input/paper-input.js';
import './kassa-grid-styles.js';
import '@vaadin/vaadin-grid/src/vaadin-grid.js';
import '@vaadin/vaadin-grid/src/vaadin-grid-filter.js';
import '@vaadin/vaadin-grid/src/vaadin-grid-sorter.js';
import './kassa-fab.js';
import './kassa-icons.js';

// Lazily loaded modules (formerly <link rel="lazy-import">), by group.
const lazyGroups = {
    'kassa-ylekanded': () => import('./kassa-ylekanded-row-details.js'),
    'kassa-admin-tooted': () => import('./kassa-admin-tooted-row-details.js'),
    'kassa-admin-tasaarveldused': () => import('./kassa-admin-tasaarveldused-row-details.js'),
    'kassa-admin-aruanded': () => import('./kassa-admin-aruanded-row-details.js'),
    'kassa-admin-tarned': () => import('./kassa-admin-tarned-row-details.js'),
};

Polymer({
    _template: html`
        <style>
            :host {
                display: block;
                position: relative;
            }

            paper-icon-button {
                padding: 0;
                width: 24px;
                height: 24px;
                color: #888;
            }

            kassa-fab {
                position: fixed;
                right: 20px;
                bottom: 20px;
            }

            /* Grid material styling*/
            vaadin-grid#table {

                font-family: Roboto, sans-serif;
                --divider-color: rgba(0, 0, 0, var(--dark-divider-opacity));
                /* as tall as its rows: all-rows-visible (vaadin-grid 3 took height: auto) */

                box-shadow: 0 2px 2px 0 rgba(0, 0, 0, 0.14),
                0 1px 5px 0 rgba(0, 0, 0, 0.12),
                0 3px 1px -2px rgba(0, 0, 0, 0.2);

                /* Cell styling (formerly --vaadin-grid-* mixins): see kassa-grid-styles.js */
            }
        </style>

        <vaadin-grid id="table" items="[[items]]" all-rows-visible on-active-item-changed="_onActiveItemChanged">
            <template class="row-details">
                <kassa-admin-tooted-row-details active-item="[[_activeItem]]"
                        item="[[item]]" row-details-name="[[rowDetailsName]]"></kassa-admin-tooted-row-details>
                <kassa-ylekanded-row-details active-item="[[_activeItem]]"
                        item="[[item]]" row-details-name="[[rowDetailsName]]"></kassa-ylekanded-row-details>
                <kassa-admin-tasaarveldused-row-details active-item="[[_activeItem]]" convent-id="[[conventId]]"
                        item="[[item]]" row-details-name="[[rowDetailsName]]"></kassa-admin-tasaarveldused-row-details>
                <kassa-admin-aruanded-row-details active-item="[[_activeItem]]"
                        item="[[item]]" row-details-name="[[rowDetailsName]]"></kassa-admin-aruanded-row-details>
                <kassa-admin-tarned-row-details active-item="[[_activeItem]]"
                        item="[[item]]" row-details-name="[[rowDetailsName]]"></kassa-admin-tarned-row-details>
            </template>
            <slot></slot>
            <vaadin-grid-column width="48px" flex-grow="0" hidden$="[[!isTrue(editFunc)]]">
                <template>
                    <span><paper-icon-button icon="kassa:edit" on-tap="_editItem"></paper-icon-button></span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column width="48px" flex-grow="0" hidden$="[[!isTrue(deleteFunc)]]">
                <template>
                    <span><paper-icon-button icon="kassa:trash" on-tap="_deleteItem"></paper-icon-button></span>
                </template>
            </vaadin-grid-column>
        </vaadin-grid>

        <kassa-fab hidden$="[[!isTrue(addFunc)]]" on-tap="_addItem" scroll-target="[[scrollTarget]]"></kassa-fab>
    `,
    is: "kassa-table",
    properties: {
        //Table properties
        items: {
            type: Array
        },
        dialog: {
            type: HTMLElement,
            observer: '_attachDialogListener'
        },
        conventId: {
            type: Number
        },
        rowDetailsName: {
            type: String,
            observer: '_loadRowDetails'
        },
        scrollTarget: {
            type: HTMLElement,
            observer: '_setFabLocation'
        },
        /**
         * Item that has its row details shown
         */
        _activeItem: {
            type: Object,
            readOnly: true,
            value: null
        },
        /**
         * Item, that has its edit dialog open
         */
        _editItemId: {
            type: Number,
            readOnly: true
        },
        //dialog properties
        addFunc: {
            type: String,
            value: ''
        },
        editFunc: {
            type: String,
            value: ''
        },
        deleteFunc: {
            type: String,
            value: ''
        }
    },
    behaviors: [KassaBehavior],
    importLazyGroup: function (group) {
        const load = lazyGroups[group];
        return load ? load() : Promise.reject(new Error('No imports found in the specified group.'));
    },
    ready: function () {
        window.addEventListener('resize', this._setFabLocation.bind(this));
    },
    _loadRowDetails: function (rowDetailsName) {
        if (rowDetailsName !== undefined) {
            this.importLazyGroup(rowDetailsName);
        }
    },
    _attachDialogListener: function (newVal) {
        this.listen(newVal, 'kassa-confirm', '_onDialogSubbmit');
    },
    _addItem: function () {
        const fields = this.dialog.querySelectorAll('[data-field]');

        for (let i = 0; i < fields.length; i++) {
            this._setElementValue(fields[i], '');
        }
        this._set_editItemId(null);
        this.dialog.open();
    },
    _editItem: function (event) {
        const fields = this.dialog.querySelectorAll('[data-field]');

        for (let i = 0; i < fields.length; i++) {
            this._setElementValue(fields[i], event.model.item[fields[i].getAttribute('data-field')]);
        }
        this._set_editItemId(event.model.item.id);
        this.dialog.open();
    },
    _deleteItem: function (event) {
        this.fire('kassa-backend-action', {action: this.deleteFunc, id: event.model.item.id})
    },
    _onDialogSubbmit: function () {
        const data = {
            action: this._editItemId ? this.editFunc : this.addFunc,
            id: this._editItemId,
            conventId: this.conventId,
            itemType: {},
            onSuccess: this._onDialogSuccess.bind(this),
            onError: this._onDialogError.bind(this)
        };
        const fields = this.dialog.querySelectorAll('[data-field]');

        for (let i = 0; i < fields.length; i++) {
            data.itemType[fields[i].getAttribute('data-field')] = this._getElementvalue(fields[i]);
        }
        this.fire('kassa-backend-action', data);
    },
    _onDialogSuccess: function () {
        this.dialog.close();
        this.dialog.querySelector('kassa-confirm-button').reset();
    },
    _onDialogError: function () {
        this.dialog.querySelector('kassa-confirm-button').reset();
    },
    _setElementValue: function (element, value) {
        if (element.nodeName.toLocaleLowerCase() === 'paper-toggle-button') {
            element.checked = value === element.getAttribute('data-true-value');
        } else if (element.nodeName.toLocaleLowerCase() === 'kassa-admin-tarned-rows') {
            element.clear();
        } else {
            element.value = value;
        }
    },
    _getElementvalue: function (element) {
        if (element.nodeName.toLocaleLowerCase() === 'paper-toggle-button') {
            return element.checked ? element.getAttribute('data-true-value') : element.getAttribute('data-false-value')
        } else {
            return element.value === '__null__' ? null : element.value;
        }
    },
    _onActiveItemChanged: function (event) {
        if (this.rowDetailsName !== undefined) {
            if (event.detail.value === null) {
                this.$.table.detailsOpenedItems = [];
                this._set_activeItem({});
            } else {
                this._set_activeItem({
                    item: event.detail.value,
                    callback: function () {
                        this.$.table.notifyResize();
                    }.bind(this)
                });
                this.$.table.detailsOpenedItems = [event.detail.value];
            }
        }
    },
    _setFabLocation: function () {
        this.$$('kassa-fab').style.left = this.scrollTarget.getBoundingClientRect().right - 76 + 'px';
    }
})
