/**
 * PSO Configuration Profiles - Client Deliverable Website
 * JavaScript Application
 */

(function() {
    'use strict';

    // =============================================================================
    // Dashboard Filtering
    // =============================================================================

    let allPSOs = [];
    let filteredPSOs = [];

    /**
     * Initialize dashboard functionality
     */
    function initDashboard() {
        // Get all PSO cards
        const cards = document.querySelectorAll('.pso-card');
        if (!cards.length) return;

        // Build PSO data from cards
        cards.forEach(card => {
            allPSOs.push({
                element: card,
                name: card.dataset.name || '',
                sector: card.dataset.sector || '',
                pattern: card.dataset.pattern || '',
                wave: parseInt(card.dataset.wave) || 0,
                complexity: parseInt(card.dataset.complexity) || 0
            });
        });

        filteredPSOs = [...allPSOs];

        // Bind filter controls
        const searchInput = document.getElementById('search-input');
        const sectorSelect = document.getElementById('sector-filter');
        const patternSelect = document.getElementById('pattern-filter');
        const complexitySelect = document.getElementById('complexity-filter');

        if (searchInput) {
            searchInput.addEventListener('input', debounce(applyFilters, 150));
        }
        if (sectorSelect) {
            sectorSelect.addEventListener('change', applyFilters);
        }
        if (patternSelect) {
            patternSelect.addEventListener('change', applyFilters);
        }
        if (complexitySelect) {
            complexitySelect.addEventListener('change', applyFilters);
        }

        updateFilterCount();
    }

    /**
     * Apply all active filters
     */
    function applyFilters() {
        const searchQuery = (document.getElementById('search-input')?.value || '').toLowerCase().trim();
        const sectorFilter = document.getElementById('sector-filter')?.value || '';
        const patternFilter = document.getElementById('pattern-filter')?.value || '';
        const complexityFilter = document.getElementById('complexity-filter')?.value || '';

        filteredPSOs = allPSOs.filter(pso => {
            // Search filter
            if (searchQuery && !pso.name.toLowerCase().includes(searchQuery)) {
                return false;
            }

            // Sector filter
            if (sectorFilter && pso.sector !== sectorFilter) {
                return false;
            }

            // Pattern filter
            if (patternFilter && pso.pattern !== patternFilter) {
                return false;
            }

            // Complexity filter (low=1-3, medium=4-6, high=7-10)
            if (complexityFilter) {
                const c = pso.complexity;
                if (complexityFilter === 'low' && c > 3) return false;
                if (complexityFilter === 'medium' && (c < 4 || c > 6)) return false;
                if (complexityFilter === 'high' && c < 7) return false;
            }

            return true;
        });

        // Update visibility
        allPSOs.forEach(pso => {
            if (filteredPSOs.includes(pso)) {
                pso.element.classList.remove('hidden');
            } else {
                pso.element.classList.add('hidden');
            }
        });

        updateFilterCount();
    }

    /**
     * Update the filter count display
     */
    function updateFilterCount() {
        const countEl = document.getElementById('filter-count');
        if (countEl) {
            countEl.innerHTML = `Showing <strong>${filteredPSOs.length}</strong> of <strong>${allPSOs.length}</strong> PSOs`;
        }
    }

    // =============================================================================
    // Tab Navigation
    // =============================================================================

    /**
     * Initialize tab functionality
     */
    function initTabs() {
        const tabButtons = document.querySelectorAll('.tab-button');
        if (!tabButtons.length) return;

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabId = button.dataset.tab;
                if (!tabId) return;

                // Update button states
                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                // Update content visibility
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('active');
                });

                const tabContent = document.getElementById(tabId);
                if (tabContent) {
                    tabContent.classList.add('active');
                }
            });
        });
    }

    // =============================================================================
    // Tree Toggle (uses original class names: .node, .toggle)
    // =============================================================================

    /**
     * Toggle tree node expansion (original CGRT tree styling)
     * This function matches the original tree_structure.html behavior
     */
    function toggleNode(element) {
        const li = element.closest('li');
        if (!li) return;

        const toggle = element.querySelector('.toggle');
        if (!toggle) return;

        if (li.classList.contains('collapsed')) {
            li.classList.remove('collapsed');
            toggle.textContent = '\u2212'; // minus sign
            toggle.classList.add('expanded');
        } else {
            li.classList.add('collapsed');
            toggle.textContent = '+';
            toggle.classList.remove('expanded');
        }
    }

    /**
     * Initialize tree with default collapsed state
     * Uses original class names (.node.site, .node.subsite, .toggle)
     */
    function initTree() {
        const treeContainer = document.querySelector('.tree-content .tree');
        if (!treeContainer) return;

        // Collapse sites and subsites by default (matching original behavior)
        treeContainer.querySelectorAll('.node.site, .node.subsite').forEach(node => {
            const li = node.closest('li');
            if (li && li.querySelector('ul')) {
                li.classList.add('collapsed');
                const toggle = node.querySelector('.toggle');
                if (toggle) {
                    toggle.textContent = '+';
                    toggle.classList.remove('expanded');
                }
            }
        });
    }

    /**
     * Expand all tree nodes
     */
    function expandAllTree() {
        const treeContent = document.querySelector('.tree-content');
        if (!treeContent) return;

        treeContent.querySelectorAll('.tree li.collapsed').forEach(li => {
            li.classList.remove('collapsed');
            const toggle = li.querySelector('.toggle');
            if (toggle) {
                toggle.textContent = '\u2212';
                toggle.classList.add('expanded');
            }
        });
    }

    /**
     * Collapse all tree nodes (except PSO root)
     */
    function collapseAllTree() {
        const treeContent = document.querySelector('.tree-content');
        if (!treeContent) return;

        treeContent.querySelectorAll('.tree li').forEach(li => {
            if (li.querySelector('ul') && !li.querySelector('.node.pso')) {
                li.classList.add('collapsed');
                const toggle = li.querySelector('.toggle');
                if (toggle) {
                    toggle.textContent = '+';
                    toggle.classList.remove('expanded');
                }
            }
        });
    }

    // =============================================================================
    // Frozen Column Offset (Estimation Table)
    // =============================================================================

    /**
     * Update the sticky left offset of .est-type-col cells in a wrapper
     * based on the rendered width of the .est-site-name column.
     */
    function syncTypeColOffset(wrapper) {
        const siteCell = wrapper.querySelector('.est-site-name');
        if (!siteCell) return;
        const width = siteCell.offsetWidth;
        wrapper.querySelectorAll('.est-type-col').forEach(el => {
            el.style.left = width + 'px';
        });
    }

    /**
     * Initialize frozen columns and draggable resize handle.
     */
    function initFrozenColumns() {
        document.querySelectorAll('.table-scroll-wrapper').forEach(wrapper => {
            syncTypeColOffset(wrapper);

            // Add resize handle to the Site header cell
            const headerCell = wrapper.querySelector('thead .est-site-name');
            if (!headerCell) return;
            headerCell.style.position = 'sticky';

            const handle = document.createElement('div');
            handle.className = 'col-resize-handle';
            headerCell.style.position = 'sticky';
            headerCell.appendChild(handle);

            let startX, startWidth;

            handle.addEventListener('mousedown', function(e) {
                e.preventDefault();
                startX = e.pageX;
                startWidth = headerCell.offsetWidth;
                handle.classList.add('active');
                document.body.style.cursor = 'col-resize';
                document.body.style.userSelect = 'none';

                function onMouseMove(e) {
                    const delta = e.pageX - startX;
                    const newWidth = Math.max(100, startWidth + delta);
                    // Apply width to all site-name cells
                    wrapper.querySelectorAll('.est-site-name').forEach(el => {
                        el.style.minWidth = newWidth + 'px';
                        el.style.maxWidth = newWidth + 'px';
                    });
                    syncTypeColOffset(wrapper);
                }

                function onMouseUp() {
                    handle.classList.remove('active');
                    document.body.style.cursor = '';
                    document.body.style.userSelect = '';
                    document.removeEventListener('mousemove', onMouseMove);
                    document.removeEventListener('mouseup', onMouseUp);
                }

                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
            });
        });
    }

    // =============================================================================
    // Utility Functions
    // =============================================================================

    /**
     * Debounce function for search input
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // =============================================================================
    // Global Exports
    // =============================================================================

    // Expose functions for inline event handlers
    // toggleNode is the function name used in original tree_structure.html onclick handlers
    window.toggleNode = toggleNode;
    window.expandAllTree = expandAllTree;
    window.collapseAllTree = collapseAllTree;

    // =============================================================================
    // Initialization
    // =============================================================================

    document.addEventListener('DOMContentLoaded', () => {
        initDashboard();
        initTabs();
        initTree();
        initFrozenColumns();
    });

})();
