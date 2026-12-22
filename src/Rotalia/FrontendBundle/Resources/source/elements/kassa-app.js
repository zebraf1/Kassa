import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-icon-button/paper-icon-button.js';
import '@polymer/app-layout/app-header/app-header.js';
import '@polymer/app-layout/app-toolbar/app-toolbar.js';
import '@polymer/app-layout/app-scroll-effects/app-scroll-effects.js';
import '@polymer/app-layout/app-drawer-layout/app-drawer-layout.js';
import '@polymer/app-layout/app-drawer/app-drawer.js';
import '@polymer/app-layout/app-header-layout/app-header-layout.js';
import './kassa-left-drawer.js';
import './kassa-right-drawer.js';
import './kassa-pages.js';
import './kassa-backend.js';
import './kassa-toast.js';
import './kassa-icons.js';
import './kassa-route.js';

Polymer({
    _template: html`
        <style>
            :host {
                display: block;
                height: 100%;
            }

            app-header {
                background-color: var(--kassa-primary-color);
                color: #FFFFFF;
            }

            div[main-title] {
                font-size: 50px;
                margin-left: 10%;
            }

            app-toolbar img {
                height: 1.2em;
                width: 1.2em;
            }

            app-toolbar span {
                position: absolute;
                bottom: 0.15em;

            }

            #leftDrawer {
                --app-drawer-width: 256px;
            }

            /* Mingi bug on app-draweriga, ootab lahendust
            #rightDrawer {
                --app-drawer-width: 320px;
            }
            */

            [hidden] {
                display: none;
            }

            @media (max-height: 600px) {
                app-toolbar.spacer {
                    display: none;
                }
            }
        </style>


        <kassa-backend id="backend"
                       member="{{member}}"
                       point-of-sale-id="{{pointOfSaleId}}"
                       settings="{{settings}}"
                       members="{{members}}"
                       products="{{products}}"
                       product-groups="{{productGroups}}"
                       point-of-sales="{{pointOfSales}}"
                       transfers="{{transfers}}"
                       credit-nettings="{{creditNettings}}"
                       purchases="{{purchases}}"
                       single-report="{{singleReport}}"
                       updates="{{updates}}"
                       reports="{{reports}}"
                       economy-report="{{economyReport}}"
                       credit-limits="{{creditLimits}}"></kassa-backend>

        <kassa-route member="[[member]]"
                     page="{{page}}"
                     navigation="[[navigation]]"
                     convent-id="[[configuration.selectedConventId]]"
                     point-of-sale-id="[[pointOfSaleId]]"></kassa-route>

        <kassa-toast id="toast" duration="5000"></kassa-toast>

        <app-drawer-layout fullbleed responsive-width="800px" narrow="{{leftNarrow}}">
            <app-drawer id="leftDrawer" align="left" slot="drawer">
                <kassa-left-drawer page="[[page]]"
                                   member="[[member]]"
                                   active-convents="[[settings.activeConvents]]"
                                   navigation="[[navigation]]"
                                   configuration="{{configuration}}"
                                   point-of-sale-id="[[pointOfSaleId]]"></kassa-left-drawer>
            </app-drawer>
            <app-drawer-layout fullbleed responsive-width="1120px" narrow="{{rightNarrow}}" id="rightDrawerLayout">
                <app-header-layout fullbleed has-scrolling-region>
                    <app-header slot="header" condenses reveals effects="material">
                        <app-toolbar>
                            <paper-icon-button icon="kassa:menu" hidden$="[[!leftNarrow]]"
                                               on-tap="_toggleLeftDrawer"></paper-icon-button>
                            <div condensed-title>
                                <img src="images/icons/icon-96x96.png" alt="õkassa logo"/>
                                <span>KASSA</span>
                            </div>
                            <paper-icon-button icon="kassa:help" hidden$="[[!rightNarrow]]"
                                               on-tap="_toggleRightDrawer"></paper-icon-button>
                        </app-toolbar>
                        <app-toolbar class="spacer"></app-toolbar>
                        <app-toolbar>
                            <div main-title>
                                <img src="images/icons/icon-96x96.png" alt="õkassa logo"/>
                                <span>KASSA</span>
                            </div>
                        </app-toolbar>
                    </app-header>

                    <kassa-pages selected="[[page]]" scroll-target="{{scrollTarget}}" attr-for-selected="data-page">
                        <kassa-loading-page data-page="loading"></kassa-loading-page>
                        <kassa-login data-page="login"></kassa-login>
                        <kassa-logout data-page="logout"></kassa-logout>
                        <kassa-ost data-page="ost"
                                   member="[[member]]"
                                   products="[[products]]"
                                   product-groups="[[productGroups]]"
                                   convent-id="[[configuration.selectedConventId]]"></kassa-ost>
                        <kassa-aruanne data-page="aruanne"
                                       convent-id="[[configuration.selectedConventId]]"
                                       member="[[member]]"
                                       products="[[products]]"
                                       previous-report="[[singleReport]]"
                                       updates="[[updates]]"
                                       product-groups="[[productGroups]]"></kassa-aruanne>
                        <kassa-ylevaade-ostud data-page="ylevaade-ostud"
                                              member-id="[[member.id]]"
                                              purchases="[[purchases]]"></kassa-ylevaade-ostud>
                        <kassa-ylevaade-ylekanded
                                data-page="ylevaade-ylekanded"
                                member-id="[[member.id]]"
                                transfers="[[transfers]]"></kassa-ylevaade-ylekanded>
                        <kassa-admin-tooted data-page="admin-tooted"
                                            convent-id="[[configuration.selectedConventId]]"
                                            products="[[products]]"
                                            product-groups="[[productGroups]]"></kassa-admin-tooted>
                        <kassa-admin-tootegrupid data-page="admin-tootegrupid"
                                                 product-groups="[[productGroups]]"></kassa-admin-tootegrupid>
                        <kassa-admin-kassad data-page="admin-kassad"
                                            convent-id="[[configuration.selectedConventId]]"
                                            point-of-sales="[[pointOfSales]]"></kassa-admin-kassad>
                        <kassa-admin-ylekanded data-page="admin-ylekanded"
                                               convent-id="[[configuration.selectedConventId]]"
                                               transfers="[[transfers]]"></kassa-admin-ylekanded>
                        <kassa-admin-tasaarveldused data-page="admin-tasaarveldused"
                                                    convent-id="[[configuration.selectedConventId]]"
                                                    credit-nettings="[[creditNettings]]"></kassa-admin-tasaarveldused>
                        <kassa-admin-ostud data-page="admin-ostud"
                                           convent-id="[[configuration.selectedConventId]]"
                                           purchases="[[purchases]]"></kassa-admin-ostud>
                        <kassa-admin-aruanded data-page="admin-aruanded"
                                              convent-id="[[configuration.selectedConventId]]"
                                              reports="[[reports]]"></kassa-admin-aruanded>
                        <kassa-admin-kasutajad data-page="admin-kasutajad"
                                              convent-id="[[configuration.selectedConventId]]"
                                              members="[[members]]"></kassa-admin-kasutajad>
                        <kassa-admin-tarned data-page="admin-tarned"
                                            convent-id="[[configuration.selectedConventId]]"
                                            deliveries="[[reports]]"
                                            products="[[products]]"></kassa-admin-tarned>
                        <kassa-admin-majandusaruanne data-page="admin-majandusaruanne"
                                                     convent-id="[[configuration.selectedConventId]]"
                                                     products="[[products]]"
                                                     economy-report="[[economyReport]]"></kassa-admin-majandusaruanne>
                        <kassa-super-admin-satted data-page="super-admin-satted"
                                                  credit-limits="[[creditLimits]]"></kassa-super-admin-satted>
                        <kassa-ostud-voog data-page="ostud-voog" purchases="[[purchases]]"></kassa-ostud-voog>
                    </kassa-pages>
                </app-header-layout>

                <app-drawer id="rightDrawer" align="end" slot="drawer">
                    <kassa-right-drawer active-convents="[[settings.activeConvents]]"></kassa-right-drawer>
                </app-drawer>

            </app-drawer-layout>
        </app-drawer-layout>
    `,
    is: "kassa-app",
    properties: {
        //Navigation
        navigation: {
            type: Array,
            readOnly: true,
            value: function () {
                return [
                    {page: 'ost', name: 'Osta õllekassast', role: 'ROLE_USER'},
                    {page: 'aruanne', name: 'Koosta aruanne', role: 'ROLE_USER'},
                    {page: 'ylevaade-ostud', name: 'Ostud', role: 'ROLE_USER'},
                    {page: 'ylevaade-ylekanded', name: 'Ülekanded', role: 'ROLE_USER'},
                    {page: 'admin-ostud', name: 'Konvendi ostud', role: 'ROLE_ADMIN'},
                    {page: 'admin-ylekanded', name: 'Konvendi ülekanded', role: 'ROLE_ADMIN'},
                    {page: 'admin-aruanded', name: 'Aruanded', role: 'ROLE_ADMIN'},
                    {page: 'admin-tarned', name: 'Tarned', role: 'ROLE_ADMIN'},
                    {page: 'admin-tooted', name: 'Tooted', role: 'ROLE_ADMIN'},
                    {page: 'admin-tootegrupid', name: 'Tootegrupid', role: 'ROLE_ADMIN'},
                    {page: 'admin-kasutajad', name: 'Kasutajad', role: 'ROLE_ADMIN'},
                    {page: 'admin-kassad', name: 'Müügipunktid', role: 'ROLE_ADMIN'},
                    {page: 'admin-tasaarveldused', name: 'Tasaarveldused', role: 'ROLE_ADMIN'},
                    {page: 'admin-majandusaruanne', name: 'Majandusaruanne', role: 'ROLE_ADMIN'},
                    {page: 'super-admin-satted', name: 'Sätted', role: 'ROLE_SUPER_ADMIN'}
                ];
            }
        },
        page: {
            type: String,
            observer: '_onPageChange'
        },
        scrollTarget: {
            type: HTMLElement
        },
        configuration: {
            type: Object,
            value: {}
        }
    },
    behaviors: [KassaBehavior],
    listeners: {
        'kassa-message-success': '_onSuccessMessage',
        'kassa-message-error': '_onErrorMessage',
        'kassa-message-warning': '_onWarningMessage',
        'kassa-backend-action': '_onBackendAction'
    },
    ready: function () {
        this.scrollTarget = this.$$('app-header-layout').$.contentContainer;
        this.fire('kassa-app-loaded');

        if (sessionStorage.getItem('cacheUpdate')) {
            sessionStorage.removeItem('cacheUpdate');
            this._onSuccessMessage({detail: 'ÕKassa uuendatud'});
        }
    },
    _onSuccessMessage: function (event) {
        this.$.toast.success(event.detail);
    },
    _onWarningMessage: function (event) {
        this.$.toast.warning(event.detail);
    },
    _onErrorMessage: function (event) {
        this.$.toast.error(event.detail);
    },
    _onBackendAction: function (event) {
        this.$.backend.doAction(event.detail);
    },
    _toggleLeftDrawer: function () {
        this.$.leftDrawer.toggle();
    },
    _toggleRightDrawer: function () {
        this.$.rightDrawer.toggle();
    },
    _onPageChange: function (newPage, oldPage) {
        if (this.leftNarrow) {
            if (((typeof oldPage === 'undefined') && (newPage !== 'login')) || oldPage === 'login') {
                this.$.leftDrawer.open();
            } else {
                this.$.leftDrawer.close();
            }
        }
    }
})
