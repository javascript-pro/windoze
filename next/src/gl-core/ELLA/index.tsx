// ella/next/src/gl-core/ELLA/index.tsx
import ELLA from './ELLA';

import { init } from './crud/actions/init';
import { setCRUD } from './crud/actions/setCRUD'
import { createAPI } from './crud/actions/createAPI';
import { readAPI } from './crud/actions/readAPI';
import { updateAPI } from './crud/actions/updateAPI';
import { deleteAPI } from './crud/actions/deleteAPI';
import { fetchSchema } from './crud/actions/fetchSchema';
import { setBus } from './crud/actions/setBus';
import { setAkte, resetAkte } from './crud/actions/setAkte';
import { setAkteDiff } from './crud/actions/setAkteDiff';

import { useCRUD } from './crud/hooks/useCRUD';
import { useBus } from './crud/hooks/useBus';
import { useRecord } from './crud/hooks/useRecord';
import { useLabel } from './crud/hooks/useLabel';
import { useSchema } from './crud/hooks/useSchema';
import { useAkte } from './crud/hooks/useAkte';
import { useAkteDiff } from './crud/hooks/useAkteDiff';

import AppHulle from './crud/components/AppHulle';
import CRUDDialog from './crud/components/CRUDDialog';
import Selected from './crud/components/Selected';
import NeueAkte from './crud/components/NeueAkte';
import Formular from './crud/components/Formular';
import Record from './crud/components/Record';
import Tabellen from './crud/components/Tabellen';
import Startseite from './crud/components/Startseite';
import IDSelect from './crud/components/IDSelect';
import Geladen from './crud/components/Geladen';
import Topbar from './crud/components/Topbar';
import Suchen from './crud/components/Suchen';

import {
    AkteSheet,
    AkteField,
    Registerkarten,
    Unfalldaten,
    Zahlungen,
    Schadenpositionen,
} from './Akten';

export {
    AkteSheet,
    AkteField,
    Registerkarten,
    Unfalldaten,
    Zahlungen,
    Schadenpositionen,
}

export {
    ELLA,
    Geladen,
    Startseite,
    AppHulle,
    IDSelect,
    Topbar,
    Suchen,
    Record,
    Tabellen,
    Formular,
    NeueAkte,
    Selected,
    CRUDDialog,
}

export {
    init,
    fetchSchema,
    setBus,
    useLabel,
    useRecord,
    useBus,
    useSchema,
    useAkte,
    useCRUD,
    setCRUD,
    resetAkte,
    setAkte,
    createAPI,
    readAPI,
    updateAPI,
    deleteAPI,
    setAkteDiff,
    useAkteDiff,
}
