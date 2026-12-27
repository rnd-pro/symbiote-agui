import { FIELD_TEMPLATE, TEXTAREA_TEMPLATE } from './controls/field/template.js';
import { BUTTON_TEMPLATE } from './controls/button/template.js';
import { NAV_TEMPLATE } from './controls/nav/template.js';
import { BREADCRUMBS_TEMPLATE } from './controls/breadcrumbs/template.js';
import { SELECT_TEMPLATE } from './controls/select/template.js';
import { TOGGLE_TEMPLATE } from './controls/toggle/template.js';
import { THEME_TOGGLE_TEMPLATE } from './controls/theme-toggle/template.js';
import { THEME_SELECTOR_TEMPLATE, THEME_SELECTOR_STATUS_CLASSES } from './controls/theme-selector/template.js';
import { STATE_TEMPLATE } from './feedback/state/template.js';
import { PRELOADER_TEMPLATE } from './feedback/preloader/template.js';
import { STEPS_TEMPLATE } from './feedback/steps/template.js';
import { ICON_TEMPLATE } from './content/icon/template.js';
import { SIDEBAR_TEMPLATE } from './layouts/sidebar/template.js';
import { SIDEBAR_BLOCK_TEMPLATE } from './layouts/sidebar-block/template.js';
import { TABS_TEMPLATE, TAB_BUTTON_TEMPLATE } from './controls/tabs/template.js';
import { DIALOG_TEMPLATE } from './feedback/dialog/template.js';
import { FILTER_TEMPLATE, FILTER_FIELD_TEMPLATE } from './widgets/filter/template.js';
import { CHART_TEMPLATE } from './widgets/chart/template.js';
import { MAP_TEMPLATE } from './widgets/map/template.js';
import { MARKDOWN_TEMPLATE } from './widgets/markdown/template.js';
import { DIAGRAM_TEMPLATE } from './widgets/diagram/template.js';
import { IMS_TEMPLATE } from './widgets/ims/template.js';
import { KANBAN_TEMPLATE, KANBAN_COLUMN_TEMPLATE, KANBAN_CARD_TEMPLATE } from './widgets/kanban/template.js';
import { TABLE_TEMPLATE, TABLE_ROW_TEMPLATE, TABLE_HEADING_TEMPLATE, TABLE_CELL_TEMPLATE } from './widgets/table/template.js';
import { LIST_TEMPLATE } from './widgets/list/template.js';
import { EXPLORER_TEMPLATE } from './widgets/explorer/template.js';
import {
  MESSAGE_TEMPLATE,
} from './feedback/message/template.js';

export let UILIB_TEMPLATES = Object.freeze({
  explorer: EXPLORER_TEMPLATE,
  field: FIELD_TEMPLATE,
  button: BUTTON_TEMPLATE,
  nav: NAV_TEMPLATE,
  breadcrumbs: BREADCRUMBS_TEMPLATE,
  textarea: TEXTAREA_TEMPLATE,
  select: SELECT_TEMPLATE,
  toggle: TOGGLE_TEMPLATE,
  themeToggle: THEME_TOGGLE_TEMPLATE,
  themeSelector: THEME_SELECTOR_TEMPLATE,
  state: STATE_TEMPLATE,
  preloader: PRELOADER_TEMPLATE,
  steps: STEPS_TEMPLATE,
  icon: ICON_TEMPLATE,
  sidebar: SIDEBAR_TEMPLATE,
  sidebarBlock: SIDEBAR_BLOCK_TEMPLATE,
  tabs: TABS_TEMPLATE,
  tabButton: TAB_BUTTON_TEMPLATE,
  dialog: DIALOG_TEMPLATE,
  chart: CHART_TEMPLATE,
  map: MAP_TEMPLATE,
  markdown: MARKDOWN_TEMPLATE,
  diagram: DIAGRAM_TEMPLATE,
  ims: IMS_TEMPLATE,
  kanban: KANBAN_TEMPLATE,
  kanbanColumn: KANBAN_COLUMN_TEMPLATE,
  kanbanCard: KANBAN_CARD_TEMPLATE,
  table: TABLE_TEMPLATE,
  tableRow: TABLE_ROW_TEMPLATE,
  tableHeading: TABLE_HEADING_TEMPLATE,
  tableCell: TABLE_CELL_TEMPLATE,
  list: LIST_TEMPLATE,
  filter: FILTER_TEMPLATE,
  filterField: FILTER_FIELD_TEMPLATE,
  message: MESSAGE_TEMPLATE,
});

// Classes selected by component logic must be compiled even before that state renders.
export let UILIB_STATE_CLASSES = Object.freeze(Object.values(THEME_SELECTOR_STATUS_CLASSES).flatMap((value) => value.split(' ')));
