import '@ajf/ui/theme.css';
import './style.css';
import {startCatalog} from '../../libs/showcase/src/start.ts';
import {mount} from './workspace.js';
void startCatalog(mount, false);
