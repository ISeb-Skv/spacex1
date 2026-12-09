import launchpadsData from '../data/launchpads.json';
import launchesData from '../data/launches.json';

class SpaceX {
    async launchpads() {
        return Promise.resolve(launchpadsData);
    }
    async launches() {
        return Promise.resolve(launchesData);
    }
    async launchpad(id) {
        return Promise.resolve(launchpadsData.find(p => p.id === id));
    }
}

export { SpaceX };
