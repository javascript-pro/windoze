// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/initialState.tsx
import {
  TCRUDState,
} from '../types';

export const initialState: TCRUDState = {
  crudDialog: null,
  akteDiff: null,
  akte: null,
  Versicherer: {
    fields: [
      {
        required: true,
        name: 'Versicherer',
        value: '',
        label: 'Versicherer',
        type: 'text',
      },
      {
        required: false,
        name: 'Straße',
        value: '',
        label: 'Straße',
        type: 'text',
      },
      {
        required: false,
        name: 'PLZ',
        value: '',
        label: 'PLZ',
        type: 'text',
      },
      {
        required: false,
        name: 'Ort',
        value: '',
        label: 'Ort',
        type: 'text',
      },
      {
        required: false,
        name: 'EMail',
        value: '',
        label: 'E-Mail',
        type: 'text',
      },
      {
        required: false,
        name: 'Telefonnummer',
        value: '',
        label: 'Telefonnummer',
        type: 'text',
      },
    ],
  },
  
  Mandanten: {
    fields: [
      { required: true, name: 'Vorname', value: '', label: 'Vorname', type: 'text' },
      { required: true, name: 'Nachname', value: '', label: 'Nachname', type: 'text' },
      { 
        required: true, 
        name: 'Geschlecht', 
        value: '', 
        label: 'Geschlecht', 
        type: 'radio',
        options: [
          { value: 'm', label: 'Männlich' },
          { value: 'w', label: 'Weiblich' },
        ],
      },
     
      { required: false, name: 'Straße', value: '', label: 'Straße', type: 'text' },
      { required: false, name: 'PLZ', value: '', label: 'PLZ', type: 'text' },
      { required: false, name: 'Ort', value: '', label: 'Ort', type: 'text' },
      { required: false, name: 'Telefonnummer', value: '', label: 'Telefonnummer', type: 'text' },
      { required: false, name: 'EMail', value: '', label: 'E-Mail', type: 'text' },
      { required: false, name: 'vorsteuerabzugsberechtigt', value: 0, label: 'vorsteuerabzugsberechtigt', type: 'boolean' },
    ],
  },

  akten: {
    open: false,
    fields: [
      {
        required: true,
        name: 'microID',
        value: '',
        label: 'Micro ID',
        type: 'text',
      },
      {
        required: true,
        name: 'MandantenID',
        value: 0,
        label: 'Mandant',
        type: 'select',
      },
      {
        required: true,
        name: 'VersichererID',
        value: 0,
        label: 'Versicherer',
        type: 'select',
      },
    ],
  },
};
