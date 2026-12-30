import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/app-route/app-route.js';
import '@polymer/app-route/app-location.js';

Polymer({
    _template: html`
        <app-location route="{{route}}" use-hash-as-path></app-location>
        <app-route route="{{route}}"
                   pattern="/:page"
                   data="{{routeData}}"></app-route>
    `,
    is: "kassa-route",
    properties: {
        member: {
            type: Object
        },
        page: {
            type: String,
            notify: true,
            readOnly: true
        },
        navigation: {
            type: Array
        },
        routeData: {
            type: Object,
            notify: false
        },
        conventId: {
            type: Number
        },
        pointOfSaleId: {
            type: String
        }
    },
    observers: ['_computePage(routeData, member, navigation, conventId, pointOfSaleId)'],
    behaviors: [KassaBehavior],
    _computePage: function (routeData, member, navigation, conventId, pointOfSaleId) {
        const _default = 'ost';

        //Pole sisse logitud?
        if (!this.isTrue(member)) {

            if (this.isTrue(pointOfSaleId) && routeData.page === 'ostud-voog') {
                this._setPage(routeData.page);
                return null;

            } else {
                this._setPage('login');
                if (routeData.page === 'logout') {
                    this.set('routeData.page', 'login');
                }
                return null

            }
        }

        if (this.isTrue(routeData) && routeData.page) {
            //Logout pole osa navigationist (login ka mitte)
            if (routeData.page === 'logout') {
                this._setPage('logout');
                return null
            }

            for (let i = 0; i < navigation.length; i++) {
                if (routeData.page === navigation[i].page) {

                    //Has correct rights?
                    if (member.roles.indexOf(navigation[i].role) < 0) {
                        break;
                    }

                    //Has to be admin of this convent
                    if ((navigation[i].role === 'ROLE_ADMIN') && (member.conventId !== conventId) && (member.roles.indexOf('ROLE_SUPER_ADMIN') < 0)) {
                        break;
                    }

                    this._setPage(routeData.page);
                    return null
                }
            }
        }

        //Kui muud ei leia
        this._setPage(_default);
        return null
    }
})
