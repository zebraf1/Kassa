import {registerStyles, css} from '@vaadin/vaadin-themable-mixin/register-styles.js';

// Look of vaadin-grid, ported from vaadin-grid 3 (Polymer 2). Grid 3 drew these defaults itself and
// kassa-table tuned them through --vaadin-grid-* CSS mixins; grid 5 is used unthemed (src/) and
// styled here through its shadow parts instead. Must be imported before vaadin-grid is defined.
registerStyles('vaadin-grid', css`
    :host {
        background: var(--primary-background-color, #fff);
        box-sizing: border-box;
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
        font-family: Roboto, sans-serif;
    }

    [part~="cell"] ::slotted(vaadin-grid-cell-content) {
        width: 100%;
        display: inline-flex;
        justify-content: center;
        flex-direction: column;
        white-space: nowrap;
        overflow: hidden;
    }

    [part~="cell"]:not([part~="details-cell"]) {
        background: #fff;
    }

    [part~="cell"]:not([part~="details-cell"]) ::slotted(vaadin-grid-cell-content) {
        text-align: left;
        box-sizing: border-box;
        padding: 8px 4px 8px 20px;
    }

    [part~="header-cell"] ::slotted(vaadin-grid-cell-content) {
        font-weight: 500;
        height: 64px;
        color: rgba(0, 0, 0, var(--dark-secondary-opacity, 0.54));
        font-size: 12px;
    }

    [part~="body-cell"] ::slotted(vaadin-grid-cell-content) {
        height: 48px;
        color: rgba(0, 0, 0, var(--dark-primary-opacity, 0.87));
        font-size: 13px;
    }

    /* Row dividers */
    [part~="row"]:last-child [part~="header-cell"] ::slotted(vaadin-grid-cell-content) {
        border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
    }

    [part~="row"]:not([last]) [part~="body-cell"] ::slotted(vaadin-grid-cell-content) {
        border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
    }

    /* The details belong to the row: hovering it greys them too, as in grid 3. */
    :host(:not([scrolling])) [part~="row"]:hover [part~="body-cell"],
    :host(:not([scrolling])) [part~="row"]:hover [part~="details-cell"] {
        background-color: var(--paper-grey-200, #eeeeee);
    }

    /* The active row is the one with its details open: no divider between it and its details. */
    [part~="row"][details-opened] [part~="body-cell"] ::slotted(vaadin-grid-cell-content) {
        border-bottom: none;
    }

    [part~="details-cell"] ::slotted(vaadin-grid-cell-content) {
        padding-bottom: 16px;
    }

    :host(:focus),
    #table:focus {
        outline: none;
    }
`, {moduleId: 'kassa-grid-styles'});
