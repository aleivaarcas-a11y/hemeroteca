import React, { useEffect, useRef } from 'react';
import { Article } from '../types';
import { MapIcon } from './icons';

declare var L: any;

interface GeographicalMapViewProps {
  isVisible: boolean;
  onClose: () => void;
  articles: Article[];
  onSelectArticle: (article: Article) => void;
}

const GEOCODE_LOOKUP: { [key: string]: [number, number] } = {
    'madrid': [40.416775, -3.703790],
    'barcelona': [41.385063, 2.173404],
    'sevilla': [37.388630, -5.995340],
    'valencia': [39.469907, -0.376288],
    'zaragoza': [41.648823, -0.889085],
    'málaga': [36.721261, -4.421266],
    'murcia': [37.992240, -1.130654],
    'palma': [39.569600, 2.650160],
    'palma de mallorca': [39.569600, 2.650160],
    'las palmas': [28.124823, -15.430004],
    'las palmas de gran canaria': [28.124823, -15.430004],
    'bilbao': [43.263013, -2.934985],
    'alicante': [38.345996, -0.480686],
    'córdoba': [37.888175, -4.779383],
    'valladolid': [41.652270, -4.724538],
    'vigo': [42.240599, -8.720727],
    'gijón': [43.5322, -5.6615],
    'san sebastián': [43.3183, -1.9812],
    'a coruña': [43.3623, -8.4115],
    'granada': [37.1773, -3.5986],
    'vitoria': [42.8467, -2.6731],
    'oviedo': [43.3614, -5.8448],
    'santander': [43.4623, -3.8099],
    'pamplona': [42.8125, -1.6458],
};

const GeographicalMapView: React.FC<GeographicalMapViewProps> = ({ isVisible, onClose, articles, onSelectArticle }) => {
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const articlesById = useRef<{ [key: string]: Article }>({});

  useEffect(() => {
    // Make articles accessible in popup event handlers without stale closures
    articlesById.current = articles.reduce((acc, article) => {
        acc[article.id] = article;
        return acc;
    }, {} as {[key: string]: Article});
  }, [articles]);

  useEffect(() => {
    if (isVisible && mapContainerRef.current && !mapRef.current) {
        mapRef.current = L.map(mapContainerRef.current).setView([40.41, -3.7], 6);
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
            subdomains: 'abcd',
            maxZoom: 20
        }).addTo(mapRef.current);

        // Handle clicks on popup content
        mapRef.current.on('popupopen', (e: any) => {
            const popupContent = e.popup.getContent();
            if (popupContent) {
                const container = e.popup.getElement().querySelector('.leaflet-popup-content');
                if(container) {
                    container.addEventListener('click', (ev: any) => {
                        const target = ev.target.closest('a');
                        if (target && target.dataset.articleId) {
                            const article = articlesById.current[target.dataset.articleId];
                            if (article) {
                                onSelectArticle(article);
                            }
                        }
                    });
                }
            }
        });
    }

    if (isVisible && mapRef.current) {
        // Debounce map invalidation to avoid issues when modal is animating
        setTimeout(() => {
            mapRef.current.invalidateSize();
        }, 200);
    }
    
  }, [isVisible, onSelectArticle]);

  useEffect(() => {
      if (isVisible && mapRef.current) {
        // Clear existing markers
        mapRef.current.eachLayer((layer: any) => {
            if (layer instanceof L.Marker) {
                mapRef.current.removeLayer(layer);
            }
        });

        const articlesByLocation: { [key: string]: Article[] } = {};
        
        articles.forEach(article => {
            (article.lugarPractica || []).forEach(lugar => {
                const key = lugar.toLowerCase().trim();
                if (GEOCODE_LOOKUP[key]) {
                    if (!articlesByLocation[key]) {
                        articlesByLocation[key] = [];
                    }
                    articlesByLocation[key].push(article);
                }
            });
        });
        
        Object.entries(articlesByLocation).forEach(([locationKey, locationArticles]) => {
            const coords = GEOCODE_LOOKUP[locationKey];
            const count = locationArticles.length;

            const markerIcon = L.divIcon({
                html: `<div class="bg-teal-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 border-white shadow-lg">${count}</div>`,
                className: '',
                iconSize: [32, 32],
                iconAnchor: [16, 16]
            });

            const marker = L.marker(coords, { icon: markerIcon }).addTo(mapRef.current);
            
            let popupContent = `<strong>${locationKey.charAt(0).toUpperCase() + locationKey.slice(1)} (${count})</strong><hr class="my-1"><ul>`;
            locationArticles.slice(0, 10).forEach(article => {
                popupContent += `<li><a href="#" data-article-id="${article.id}">${article.titulo}</a></li>`;
            });
            if (count > 10) {
                 popupContent += `<li>... y ${count - 10} más.</li>`;
            }
            popupContent += '</ul>';

            marker.bindPopup(popupContent);
        });
      }
  }, [isVisible, articles]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fdfaf6] w-full max-w-6xl h-[90vh] rounded-lg shadow-2xl flex flex-col">
        <header className="p-4 border-b-2 border-[#d1c7b8] flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <MapIcon className="w-7 h-7 text-[#5a4e3e]" />
            <h2 className="text-2xl font-bold text-[#3d352a] ml-3">Mapa Geográfico de Artículos</h2>
          </div>
          <button onClick={onClose} className="text-2xl font-bold text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
        </header>
        <main ref={mapContainerRef} className="flex-grow w-full h-full" id="map">
        </main>
      </div>
    </div>
  );
};

export default GeographicalMapView;