// ella/next/src/gl-core/initialState.tsx
import pJSON from '../../../package.json';
import config from '../config.json';
import { TState } from './types';
import { initialState as crud } from './ELLA/crud/initialState';

export const initialState: TState = {
  vs: pJSON.version,
  app: config.app,
  feedback: null,
  appBarTitle: "Easy Legal Letter Assistant",
  appBarDescription: `vs ${pJSON.version}`,
  created_at: Date.now(),
  settings: {
    vs: pJSON.version,
    themeMode: null,
    themes: config.themes,
    tooltips: config.tooltips,
    drawerOpen: false,
    tabelleIndex: 0,
    optionalOff: false,
  },
  crud,
  schema: null,
  bus: {},
  formsBus: {},
};
