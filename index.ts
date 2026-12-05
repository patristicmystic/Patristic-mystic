import {registerRootComponent} from 'expo';
import App from './src/App';

// Exactly one launch overlay, owned by App. No duplicate wrapper or logo intro.
registerRootComponent(App);
