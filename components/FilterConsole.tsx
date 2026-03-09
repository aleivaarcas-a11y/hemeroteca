import React from 'react';
import { Publication } from '../types';

interface FilterOptions {
    publications: Publication[];
    tipoArticulo: string[];
    deportes: string[];
    ejeAnalitico: string[];
    tonoDiscurso: string[];
    claseSocial: string[];
    tags: string[];
}

interface FilterConsoleProps {
    isVisible: boolean;
    onClose: () => void;
    options: FilterOptions;
    filters: any;
    onFilterChange: React.Dispatch<React.SetStateAction<any>>;
}

const FilterSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="py-4">
        <h4 className="font-semibold text-md text-[#3d352a] mb-2 px-4">{title}</h4>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-2">
            {children}
        </div>
    </div>
);

const Checkbox: React.FC<{ id: string, label: string, checked: boolean, onChange: (checked: boolean) => void }> = ({ id, label, checked, onChange }) => (
     <label htmlFor={id} className="flex items-center space-x-2 p-2 rounded-md hover:bg-[#e9e3d9] cursor-pointer text-sm text-[#5a4e3e]">
        <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={e => onChange(e.target.checked)}
            className="rounded text-[#8e7a60] focus:ring-[#7a6a51] border-[#d1c7b8]"
        />
        <span className="truncate" title={label}>{label}</span>
    </label>
)


const FilterConsole: React.FC<FilterConsoleProps> = ({ isVisible, onClose, options, filters, onFilterChange }) => {
    
    const handleMultiSelectChange = (field: string, value: string) => {
        const currentValues = filters[field] || [];
        const newValues = currentValues.includes(value)
            ? currentValues.filter((item: string) => item !== value)
            : [...currentValues, value];
        onFilterChange((prev: any) => ({ ...prev, [field]: newValues }));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        onFilterChange(prev => ({ ...prev, [name]: value }));
    };

    const clearFilters = () => {
        onFilterChange({
            searchTerm: '',
            publicationId: [],
            tipoArticulo: [],
            deportes: [],
            ejeAnalitico: [],
            tonoDiscurso: [],
            claseSocial: [],
            tags: [],
            startDate: '',
            endDate: '',
        });
    };

    if (!isVisible) return null;

    return (
        <>
            <div className="fixed inset-0 bg-black/30 z-40 transition-opacity" onClick={onClose}></div>
            <div className={`fixed top-0 left-0 h-full w-80 bg-[#f5f1eb] border-r-2 border-[#d1c7b8] shadow-lg z-50 flex flex-col transition-transform transform ${isVisible ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex justify-between items-center p-4 border-b-2 border-[#d1c7b8]">
                    <h3 className="text-xl font-bold text-[#3d352a]">Consola de Filtros</h3>
                    <button onClick={onClose} className="text-[#5a4e3e] p-1 rounded-full hover:bg-[#e9e3d9]">&times;</button>
                </div>
                
                <div className="flex-grow overflow-y-auto">
                    <div className="p-4 border-b border-[#d1c7b8]">
                         <input
                            type="text"
                            name="searchTerm"
                            placeholder="Buscar en todo el texto..."
                            value={filters.searchTerm}
                            onChange={handleInputChange}
                            className="block w-full shadow-sm sm:text-sm border-[#d1c7b8] rounded-md focus:ring-[#8e7a60] focus:border-[#8e7a60]"
                        />
                    </div>
                    
                    <div className="p-4 border-b border-[#d1c7b8]">
                        <label className="block text-xs font-bold text-[#5a4e3e] uppercase mb-1">Rango de Fechas</label>
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="date"
                                name="startDate"
                                value={filters.startDate}
                                onChange={handleInputChange}
                                className="block w-full shadow-sm sm:text-xs border-[#d1c7b8] rounded-md focus:ring-[#8e7a60] focus:border-[#8e7a60]"
                            />
                            <input
                                type="date"
                                name="endDate"
                                value={filters.endDate}
                                onChange={handleInputChange}
                                className="block w-full shadow-sm sm:text-xs border-[#d1c7b8] rounded-md focus:ring-[#8e7a60] focus:border-[#8e7a60]"
                            />
                        </div>
                    </div>
                    
                    <FilterSection title="Mis Etiquetas">
                        {options.tags.map(opt => <Checkbox key={opt} id={`tag-${opt}`} label={opt} checked={filters.tags.includes(opt)} onChange={() => handleMultiSelectChange('tags', opt)} />)}
                    </FilterSection>

                    <FilterSection title="Eje Analítico">
                        {options.ejeAnalitico.map(opt => <Checkbox key={opt} id={`eje-${opt}`} label={opt} checked={filters.ejeAnalitico.includes(opt)} onChange={() => handleMultiSelectChange('ejeAnalitico', opt)} />)}
                    </FilterSection>

                    <FilterSection title="Tono del Discurso">
                        {options.tonoDiscurso.map(opt => <Checkbox key={opt} id={`tono-${opt}`} label={opt} checked={filters.tonoDiscurso.includes(opt)} onChange={() => handleMultiSelectChange('tonoDiscurso', opt)} />)}
                    </FilterSection>

                    <FilterSection title="Clase Social">
                        {options.claseSocial.map(opt => <Checkbox key={opt} id={`clase-${opt}`} label={opt} checked={filters.claseSocial.includes(opt)} onChange={() => handleMultiSelectChange('claseSocial', opt)} />)}
                    </FilterSection>

                    <FilterSection title="Deportes">
                         {options.deportes.map(opt => <Checkbox key={opt} id={`deporte-${opt}`} label={opt} checked={filters.deportes.includes(opt)} onChange={() => handleMultiSelectChange('deportes', opt)} />)}
                    </FilterSection>

                    <FilterSection title="Publicación">
                         {options.publications.map(opt => <Checkbox key={opt.id} id={`pub-${opt.id}`} label={opt.nombre} checked={filters.publicationId.includes(opt.id)} onChange={() => handleMultiSelectChange('publicationId', opt.id)} />)}
                    </FilterSection>

                    <FilterSection title="Tipo de Artículo">
                         {options.tipoArticulo.map(opt => <Checkbox key={opt} id={`tipo-${opt}`} label={opt} checked={filters.tipoArticulo.includes(opt)} onChange={() => handleMultiSelectChange('tipoArticulo', opt)} />)}
                    </FilterSection>
                </div>

                <div className="p-4 border-t-2 border-[#d1c7b8]">
                    <button onClick={clearFilters} className="w-full text-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#8e7a60] hover:bg-[#7a6a51]">
                        Limpiar Filtros
                    </button>
                </div>
            </div>
        </>
    );
};

export default FilterConsole;