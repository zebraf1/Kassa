import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {RowDetailsBehavior} from './kassa-row-details-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/iron-ajax/iron-ajax.js';
import '@polymer/paper-spinner/paper-spinner.js';
import './kassa-aruanne-summary.js';

Polymer({
    _template: html`
        <style>
            main {
                font-size: 13px;
                padding-left: 1em;
                width: 100%;

                display: flex;
                flex-flow: row wrap;
            }

            table {
                border-spacing: 0;
            }

            thead th, tbody td {
                text-align: right;
                padding: 0.3em;
            }

            thead th:first-child, tbody td:first-child {
                text-align: left;
            }

            tbody tr:nth-child(odd) {
                background-color: #e6e6e6;
            }

            tbody tr.red {
                background-color: #e6c3c5;
            }

            tbody tr.green {
                background-color: #c3e6cf;
            }

            table, kassa-aruanne-summary {
                margin: 1em;
            }

            [hidden] {
                display: none;
            }
        </style>

        <iron-ajax id="reportGet"
                   url="/api/reports/[[item.id]]"
                   loading="{{loading}}"
                   handle-as="json"
                   method="GET"
                   content-type="application/x-www-form-urlencoded"></iron-ajax>

        <main hidden$='[[isHidden]]'>
            <paper-spinner active hidden$="[[!loading]]" style="height:25px; width: 25px; margin: 0 auto;"></paper-spinner>
            <table hidden$="[[loading]]">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Toode</th>
                        <th>Suurus</th>
                        <th>Hind</th>
                        <th>Alguses</th>
                        <th>Juurde</th>
                        <th>Välja</th>
                        <th>Eeldatav</th>
                        <th>Tegelik</th>
                    </tr>
                </thead>
                <tbody>
                    <template is="dom-repeat" items="[[rows]]" as="row">
                        <tr class$="[[row.style]]">
                            <td>[[row.seq]]</td>
                            <td>[[row.name]]</td>
                            <td>[[row.amount]]</td>
                            <td>[[eur2str(row.currentPrice)]]</td>
                            <td>[[row.startCount]]</td>
                            <td>[[row.inCount]]</td>
                            <td>[[row.outCount]]</td>
                            <td>[[row.estimatedCount]]</td>
                            <td>[[row.count]]</td>
                        </tr>
                    </template>
                </tbody>
            </table>

            <kassa-aruanne-summary previous-report="[[_report.previousReport]]"
                                   updates="[[_updates]]"
                                   current-report="[[_report]]"
                                   target="[[item.target]]"
                                   flat
                                   hidden$="[[loading]]">
            </kassa-aruanne-summary>
        </main>
    `,
    is: "kassa-admin-aruanded-row-details",
    properties: {
        name: {
            type: String,
            value: 'kassa-admin-aruanded'
        },
        rows: {
            type: Array
        },
        _report: {
            type: Object
        },
        _updates: {
            type: Object
        }
    },
    behaviors: [KassaBehavior, RowDetailsBehavior],
    rowActivated: function (callback) {
        this.$.reportGet.generateRequest().completes.then(function (result) {
            const data = result.xhr.response.data;
            this.set('rows', this._computeRows(data.report, data.updates));
            this.set('_report.cash', this.item.cash);
            this.$$('kassa-aruanne-summary').calcSummary();
            this.async(function () {
                callback()
            });
        }.bind(this));
    },
    _computeRows: function (report, updates) {
        this.set('_report', report);
        this.set('_updates', updates);

        const rows = [];

        for (let i=0; i<report.reportRows.length; i++) {
            const row = {};

            row.name = report.reportRows[i].product.name;
            row.seq = report.reportRows[i].product.seq;
            row.amount = this.formatAmount(report.reportRows[i].product.amount, report.reportRows[i].product.amountType);
            row.startCount = 0;
            if (this.isTrue(report.previousReport)) {
                for (let j = 0; j < report.previousReport.reportRows.length; j++) {
                    if (report.reportRows[i].product.id === report.previousReport.reportRows[j].product.id) {
                        row.startCount = report.previousReport.reportRows[j].count;
                        break;
                    }
                }
            }
            row.inCount = 0;
            row.outCount = 0;
            if (updates.products.hasOwnProperty(report.reportRows[i].product.id)) {
                row.inCount = updates.products[report.reportRows[i].product.id].in;
                row.outCount = updates.products[report.reportRows[i].product.id].out;
            }
            row.estimatedCount = row.startCount + row.inCount - row.outCount;
            row.count = report.reportRows[i].count;
            row.currentPrice = report.reportRows[i].currentPrice;

            // CSS style for row
            row.style = '';
            if (row.count < row.estimatedCount) {
                row.style = 'red';
            } else if (row.estimatedCount < row.count) {
                row.style = 'green';
            }

            rows.push(row);
        }

        return rows;
    }
})
