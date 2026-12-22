import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import './kassa-vaadin-button-style.js';
import './kassa-date-picker-styles.js';
import '@vaadin/vaadin-date-picker/src/vaadin-date-picker.js';

Polymer({
    _template: html`
        <style>
            :host {
                width: 100%;
            }

            main {
                width: 100%;
                display: flex;
                flex-flow: column nowrap;
                justify-content: flex-start;
                align-items: flex-start;
            }

        </style>

        <main>
            <vaadin-date-picker clear-button-visible id="startDatePicker" value="{{startDate}}" max="[[endDate]]" label="Algus"></vaadin-date-picker>
            <vaadin-date-picker clear-button-visible id="endDatePicker" value="{{endDate}}" min="[[startDate]]" label="Lõpp"></vaadin-date-picker>
        </main>
    `,
    //['Jaanuar', 'Veebruar', 'Märts', 'Aprill', 'Mai', 'Juuni','Juuli', 'August', 'September', 'Oktoober', 'November', 'Detsember'];
    is: "kassa-date-picker",
    properties: {
        //Min and max value of datepicker
        startDate: {
            type: String,
            notify: true
        },
        endDate: {
            type: String,
            notify: true
        },
        _i18n: {
            type: Object,
            value: {
                monthNames: [
                    'Jaanuar', 'Veebruar', 'Märts', 'Aprill',
                    'Mai', 'Juuni','Juuli', 'August',
                    'September', 'Oktoober', 'November', 'Detsember'
                ],
                weekdays: [
                    'Pühapäev', 'Esmaspäev', 'Teisipäev', 'Kolmapäev',
                    'Neljapäev', 'Reede', 'Laupäev'
                ],
                weekdaysShort: [
                    'P', 'E', 'T', 'K', 'N', 'R', 'L'
                ],
                firstDayOfWeek: 1,
                week: 'Nädal',
                calendar: 'Kalender',
                clear: 'Tühjenda',
                today: 'Täna',
                cancel: 'Katkesta',
                // vaadin-date-picker 4 passes {day, month, year} (month counted from 0); ready() below
                // passes a Date.
                formatDate: function(d, isIso) {

                    if (isIso === undefined) {
                        isIso = false;
                    }

                    if (d instanceof Date) {
                        d = {day: d.getDate(), month: d.getMonth(), year: d.getFullYear()};
                    }

                    const year = d.year;
                    let yearString = year.toString();
                    if (yearString.length < 3 && year >= 0) {
                        yearString = (year < 10 ? '000' : '00') + year;
                    }
                    const month = d.month + 1;
                    let monthString = month.toString();
                    if (monthString.length < 2) {
                        monthString = '0' + month;
                    }
                    const day = d.day;
                    let dayString = day.toString();
                    if (dayString.length < 2) {
                        dayString = '0' + day;
                    }

                    if (isIso) {
                        return yearString + '-' + monthString + '-' + dayString;
                    } else {
                        return dayString + '.' + monthString + '.' + yearString;
                    }



                },
                parseDate: function (text) {
                    const parts = text.split('.');

                    const day = parseInt(parts[0]);
                    const month = parseInt(parts[1]) - 1;
                    const year = parseInt(parts[2]);


                    // Built as a Date first, so out-of-range parts roll over as they always have.
                    const result = new Date(0, 0);
                    result.setFullYear(year);
                    result.setMonth(month);
                    result.setDate(day);
                    if (isNaN(result.getTime())) {
                        return undefined;
                    }
                    return {day: result.getDate(), month: result.getMonth(), year: result.getFullYear()};
                },
                formatTitle: function(monthName, fullYear) {
                    return monthName + ' ' + fullYear;
                }
            }
        }
    },
    behaviors: [KassaBehavior],
    ready: function () {
        this.$.startDatePicker.set('i18n', this._i18n);
        this.$.endDatePicker.set('i18n', this._i18n);

        const today = new Date();
        this.set('endDate', this._i18n.formatDate(today,  true));
        today.setMonth(today.getMonth() - 1);
        this.set('startDate', this._i18n.formatDate(today,  true));
    }
})
