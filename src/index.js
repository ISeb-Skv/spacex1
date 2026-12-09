import * as d3 from 'd3';
import { SpaceX } from './api/spacex.js';
import worldGeo from './geo.json';

const api = new SpaceX();

const mapWidth = 900;
const mapHeight = 550;

const svg = d3.select('#map')
    .append('svg')
    .attr('viewBox', `0 0 ${mapWidth} ${mapHeight}`)
    .attr('preserveAspectRatio', 'xMidYMid meet');

const projection = d3.geoMercator()
    .fitSize([mapWidth, mapHeight], worldGeo);

const path = d3.geoPath().projection(projection);

// 1. Карта мира
svg.append('g')
    .attr('class', 'countries')
    .selectAll('path')
    .data(worldGeo.features)
    .enter()
    .append('path')
    .attr('d', path)
    .attr('fill', '#e3e3e3')
    .attr('stroke', '#ffffff')
    .attr('stroke-width', 0.5);

// 2. Точки стартовых площадок
async function drawLaunchpads() {
    try {
        const launchpads = await api.launchpads();

        svg.append('g')
            .attr('class', 'launchpads')
            .selectAll('circle')
            .data(launchpads)
            .enter()
            .append('circle')
            .attr('class', 'launchpad-dot')
            .attr('cx', d => projection([d.longitude, d.latitude])[0])
            .attr('cy', d => projection([d.longitude, d.latitude])[1])
            .attr('r', 5)
            .attr('fill', '#e63946')
            .attr('stroke', '#ffffff')
            .attr('stroke-width', 1.5)
            .attr('data-id', d => d.id)
            .append('title')
            .text(d => d.full_name || d.name);
    } catch (err) {
        console.error('Ошибка загрузки стартовых площадок:', err);
    }
}

// 3. Список запусков
async function drawLaunchesList() {
    try {
        const launches = await api.launches();
        const container = document.getElementById('listContainer');

        launches.forEach(launch => {
            const item = document.createElement('div');
            item.className = 'launch-item';
            item.textContent = launch.name;
            item.dataset.launchpadId = launch.launchpad || '';
            container.appendChild(item);
        });

        setupHoverInteraction();
    } catch (err) {
        console.error('Ошибка загрузки запусков:', err);
    }
}

// 4. Подсветка площадки
function highlightLaunchpad(id) {
    svg.selectAll('.launchpad-dot')
        .attr('r', 5)
        .attr('fill', '#e63946')
        .attr('stroke-width', 1.5);

    if (!id) return;

    svg.selectAll('.launchpad-dot')
        .filter(d => d.id === id)
        .attr('r', 10)
        .attr('fill', '#f4a261')
        .attr('stroke-width', 3);
}

// 5. Наведение на элемент списка
function setupHoverInteraction() {
    document.querySelectorAll('.launch-item').forEach(item => {
        const padId = item.dataset.launchpadId;
        if (!padId) return;

        item.addEventListener('mouseenter', () => highlightLaunchpad(padId));
        item.addEventListener('mouseleave', () => highlightLaunchpad(null));
    });
}

drawLaunchpads();
drawLaunchesList();
