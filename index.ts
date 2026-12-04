import {withLaunchDoor} from './src/components/LaunchDoor';
// index.ts
// Application entry point

import { registerRootComponent } from 'expo';
import App from './src/App';

// Register the main component
registerRootComponent(withLaunchDoor(App));
