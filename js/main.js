/* ========================================
   PSJ Alexander & Co. — Main JavaScript
   Vanilla JS, no dependencies
   ======================================== */

(function () {
    'use strict';

    // ---- Initialization ----
    document.addEventListener('DOMContentLoaded', function () {
        initStickyNav();
        initMobileMenu();
        initSmoothScroll();
        initTabs();
        initScrollAnimations();
        initActiveNav();
        setCurrentYear();
        loadTaxRates();
        loadTaxCalendar();
        loadBudgetSummary();
        initCalculator();
    });

    // ---- Sticky Navigation ----
    function initStickyNav() {
        var nav = document.getElementById('navbar');
        var ticking = false;

        window.addEventListener('scroll', function () {
            if (!ticking) {
                window.requestAnimationFrame(function () {
                    if (window.scrollY > 60) {
                        nav.classList.add('scrolled');
                    } else {
                        nav.classList.remove('scrolled');
                    }
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    // ---- Mobile Menu ----
    function initMobileMenu() {
        var toggle = document.getElementById('navToggle');
        var links = document.getElementById('navLinks');

        toggle.addEventListener('click', function () {
            toggle.classList.toggle('active');
            links.classList.toggle('open');
            document.body.style.overflow = links.classList.contains('open') ? 'hidden' : '';
        });

        // Close on link click
        var navAnchors = links.querySelectorAll('a');
        navAnchors.forEach(function (a) {
            a.addEventListener('click', function () {
                toggle.classList.remove('active');
                links.classList.remove('open');
                document.body.style.overflow = '';
            });
        });

        // Close on Escape
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && links.classList.contains('open')) {
                toggle.classList.remove('active');
                links.classList.remove('open');
                document.body.style.overflow = '';
            }
        });
    }

    // ---- Smooth Scroll ----
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', function (e) {
                var target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    history.pushState(null, '', this.getAttribute('href'));
                }
            });
        });
    }

    // ---- Tab System ----
    function initTabs() {
        var tabBtns = document.querySelectorAll('.tab-btn');
        var tabPanels = document.querySelectorAll('.tab-panel');

        tabBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                // Deactivate all
                tabBtns.forEach(function (b) {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                tabPanels.forEach(function (p) {
                    p.classList.remove('active');
                });

                // Activate clicked
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
                var panel = document.getElementById(btn.getAttribute('aria-controls'));
                if (panel) panel.classList.add('active');
            });

            // Keyboard navigation
            btn.addEventListener('keydown', function (e) {
                var btns = Array.from(tabBtns);
                var idx = btns.indexOf(btn);
                if (e.key === 'ArrowRight' && idx < btns.length - 1) {
                    btns[idx + 1].focus();
                    btns[idx + 1].click();
                } else if (e.key === 'ArrowLeft' && idx > 0) {
                    btns[idx - 1].focus();
                    btns[idx - 1].click();
                }
            });
        });
    }

    // ---- Scroll Animations ----
    function initScrollAnimations() {
        var elements = document.querySelectorAll('.animate-on-scroll');
        if (!('IntersectionObserver' in window)) {
            elements.forEach(function (el) { el.classList.add('is-visible'); });
            return;
        }
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        elements.forEach(function (el) { observer.observe(el); });
    }

    // ---- Active Nav Highlighting ----
    function initActiveNav() {
        var sections = document.querySelectorAll('section[id]');
        var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

        if (!('IntersectionObserver' in window)) return;

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var id = entry.target.getAttribute('id');
                    navLinks.forEach(function (link) {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === '#' + id) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, { threshold: 0.2, rootMargin: '-80px 0px -50% 0px' });

        sections.forEach(function (sec) { observer.observe(sec); });
    }

    // ---- Set Current Year ----
    function setCurrentYear() {
        var el = document.getElementById('year');
        if (el) el.textContent = new Date().getFullYear();
    }

    // ---- Data Loading Helper ----
    function loadJSON(url) {
        return fetch(url)
            .then(function (res) {
                if (!res.ok) throw new Error('Failed to load ' + url);
                return res.json();
            });
    }

    function formatCurrency(num) {
        return '\u00a3' + num.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    }

    function formatCurrencyDecimal(num) {
        return '\u00a3' + num.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    // ---- Tax Rates ----
    var taxData = null;

    function loadTaxRates() {
        loadJSON('data/tax-rates.json')
            .then(function (data) {
                taxData = data;
                renderTaxRates(data);
            })
            .catch(function () {
                document.getElementById('tax-rates-content').innerHTML =
                    '<p class="loading-text">Tax rates are currently being updated. Please check back soon or contact us directly.</p>';
            });
    }

    function renderTaxRates(data) {
        var container = document.getElementById('tax-rates-content');
        var updated = document.getElementById('rates-updated');

        if (updated) {
            updated.textContent = 'Tax Year ' + data.metadata.taxYear + ' | Updated ' + formatDate(data.metadata.lastUpdated);
        }

        var html = '';

        // Income Tax
        html += '<div class="rate-card">';
        html += '<div class="rate-card-header">Income Tax (England & NI)</div>';
        html += '<table class="rate-table"><thead><tr><th>Band</th><th>Income</th><th>Rate</th></tr></thead><tbody>';
        data.incomeTax.england.forEach(function (band) {
            var range = band.to ? formatCurrency(band.from) + ' \u2013 ' + formatCurrency(band.to) : 'Over ' + formatCurrency(band.from);
            html += '<tr><td>' + band.band + '</td><td>' + range + '</td><td>' + band.rate + '%</td></tr>';
        });
        html += '</tbody></table>';
        html += '<div class="rate-note">' + data.personalAllowance.note + '</div>';
        html += '</div>';

        // Corporation Tax
        html += '<div class="rate-card">';
        html += '<div class="rate-card-header">Corporation Tax</div>';
        html += '<table class="rate-table"><thead><tr><th>Band</th><th>Profits</th><th>Rate</th></tr></thead><tbody>';
        data.corporationTax.forEach(function (band) {
            var range = band.to ? formatCurrency(band.from) + ' \u2013 ' + formatCurrency(band.to) : 'Over ' + formatCurrency(band.from);
            html += '<tr><td>' + band.band + '</td><td>' + range + '</td><td>' + band.rate + '%</td></tr>';
        });
        html += '</tbody></table></div>';

        // Capital Gains Tax
        html += '<div class="rate-card">';
        html += '<div class="rate-card-header">Capital Gains Tax</div>';
        html += '<table class="rate-table"><thead><tr><th>Category</th><th>Basic Rate</th><th>Higher Rate</th></tr></thead><tbody>';
        html += '<tr><td>Residential Property</td><td>' + data.capitalGainsTax.rates.basicRate.residential + '%</td><td>' + data.capitalGainsTax.rates.higherRate.residential + '%</td></tr>';
        html += '<tr><td>Other Assets</td><td>' + data.capitalGainsTax.rates.basicRate.other + '%</td><td>' + data.capitalGainsTax.rates.higherRate.other + '%</td></tr>';
        html += '</tbody></table>';
        html += '<div class="rate-note">Annual Exempt Amount: ' + formatCurrency(data.capitalGainsTax.annualExemption) + '</div>';
        html += '</div>';

        // Dividend Tax
        html += '<div class="rate-card">';
        html += '<div class="rate-card-header">Dividend Tax</div>';
        html += '<table class="rate-table"><thead><tr><th>Band</th><th>Rate</th></tr></thead><tbody>';
        data.dividendTax.rates.forEach(function (band) {
            html += '<tr><td>' + band.band + '</td><td>' + band.rate + '%</td></tr>';
        });
        html += '</tbody></table>';
        html += '<div class="rate-note">Dividend Allowance: ' + formatCurrency(data.dividendTax.allowance) + '</div>';
        html += '</div>';

        // National Insurance
        html += '<div class="rate-card">';
        html += '<div class="rate-card-header">National Insurance (Employee)</div>';
        html += '<table class="rate-table"><thead><tr><th>Detail</th><th>Amount/Rate</th></tr></thead><tbody>';
        html += '<tr><td>Primary Threshold</td><td>' + formatCurrency(data.nationalInsurance.employeeClass1.primaryThreshold) + ' p.a.</td></tr>';
        html += '<tr><td>Upper Earnings Limit</td><td>' + formatCurrency(data.nationalInsurance.employeeClass1.upperEarningsLimit) + ' p.a.</td></tr>';
        html += '<tr><td>Main Rate</td><td>' + data.nationalInsurance.employeeClass1.mainRate + '%</td></tr>';
        html += '<tr><td>Rate Above UEL</td><td>' + data.nationalInsurance.employeeClass1.additionalRate + '%</td></tr>';
        html += '</tbody></table></div>';

        // VAT
        html += '<div class="rate-card">';
        html += '<div class="rate-card-header">VAT Rates</div>';
        html += '<table class="rate-table"><thead><tr><th>Type</th><th>Rate</th></tr></thead><tbody>';
        html += '<tr><td>Standard Rate</td><td>' + data.vat.standard + '%</td></tr>';
        html += '<tr><td>Reduced Rate</td><td>' + data.vat.reduced + '%</td></tr>';
        html += '<tr><td>Zero Rate</td><td>' + data.vat.zero + '%</td></tr>';
        html += '</tbody></table>';
        html += '<div class="rate-note">Registration Threshold: ' + formatCurrency(data.vat.registrationThreshold) + '</div>';
        html += '</div>';

        container.innerHTML = html;
    }

    // ---- Tax Calendar ----
    function loadTaxCalendar() {
        loadJSON('data/tax-calendar.json')
            .then(function (data) {
                renderTaxCalendar(data);
            })
            .catch(function () {
                document.getElementById('tax-calendar-content').innerHTML =
                    '<p class="loading-text">Tax calendar is currently being updated. Please check back soon.</p>';
            });
    }

    function renderTaxCalendar(data) {
        var container = document.getElementById('tax-calendar-content');
        var updated = document.getElementById('calendar-updated');

        if (updated) {
            updated.textContent = 'Tax Year ' + data.metadata.taxYear + ' | Updated ' + formatDate(data.metadata.lastUpdated);
        }

        var now = new Date();
        var html = '';

        // Group events by year-month
        var groups = {};
        data.events.forEach(function (evt) {
            var d = new Date(evt.date);
            var key = d.toLocaleDateString('en-GB', { year: 'numeric', month: 'long' });
            if (!groups[key]) groups[key] = [];
            groups[key].push(evt);
        });

        Object.keys(groups).forEach(function (monthKey) {
            html += '<div class="calendar-section">';
            html += '<div class="calendar-section-title">' + monthKey + '</div>';
            groups[monthKey].forEach(function (evt) {
                var d = new Date(evt.date);
                var isUpcoming = d >= now && d <= new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
                var isPast = d < now;
                html += '<div class="calendar-event' + (isUpcoming ? ' upcoming' : '') + '">';
                html += '<div class="calendar-date">';
                html += '<span class="day">' + d.getDate() + '</span>';
                html += '<span class="month">' + d.toLocaleDateString('en-GB', { month: 'short' }) + '</span>';
                html += '</div>';
                html += '<div class="calendar-details">';
                html += '<h4>' + evt.title + (isPast ? ' <span style="font-size:0.75rem;color:#999;">(Past)</span>' : '') + '</h4>';
                html += '<p>' + evt.description + '</p>';
                html += '</div></div>';
            });
            html += '</div>';
        });

        // VAT Quarters
        if (data.vatQuarters) {
            html += '<div class="vat-quarters">';
            html += '<h4>VAT Quarterly Deadlines</h4>';
            html += '<table class="rate-table"><thead><tr><th>Quarter</th><th>Period End</th><th>Payment Deadline</th></tr></thead><tbody>';
            data.vatQuarters.forEach(function (q) {
                html += '<tr><td>' + q.quarter + '</td><td>' + formatDate(q.periodEnd) + '</td><td>' + formatDate(q.deadline) + '</td></tr>';
            });
            html += '</tbody></table></div>';
        }

        // PAYE info
        if (data.payeDates) {
            html += '<div class="paye-info">';
            html += '<h4>Monthly PAYE Deadlines</h4>';
            html += '<p style="font-size:0.875rem;color:#6B6B6B;">' + data.payeDates.monthlyDeadline + '</p>';
            html += '<p style="font-size:0.8rem;color:#999;margin-top:4px;">' + data.payeDates.note + '</p>';
            html += '</div>';
        }

        container.innerHTML = html;
    }

    // ---- Budget Summary ----
    function loadBudgetSummary() {
        loadJSON('data/budget-summary.json')
            .then(function (data) {
                renderBudgetSummary(data);
            })
            .catch(function () {
                document.getElementById('budget-content').innerHTML =
                    '<p class="loading-text">Budget summary is currently being updated. Please check back soon.</p>';
            });
    }

    function renderBudgetSummary(data) {
        var container = document.getElementById('budget-content');
        var updated = document.getElementById('budget-updated');
        var title = document.getElementById('budget-title');

        if (title) title.textContent = data.metadata.title;
        if (updated) updated.textContent = 'Updated ' + formatDate(data.metadata.lastUpdated);

        var html = '<div class="budget-grid">';

        data.highlights.forEach(function (item) {
            html += '<div class="budget-card">';
            html += '<span class="budget-category ' + (item.impact || 'neutral') + '">' + item.category + '</span>';
            html += '<h4>' + item.title + '</h4>';
            html += '<p>' + item.summary + '</p>';
            html += '<span class="budget-effective">Effective: ' + item.effectiveDate + '</span>';
            html += '</div>';
        });

        html += '</div>';
        container.innerHTML = html;
    }

    // ---- Tax Calculator ----
    function initCalculator() {
        var input = document.getElementById('gross-salary');
        var results = document.getElementById('calc-results');
        var debounceTimer;

        input.addEventListener('input', function () {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(function () {
                var salary = parseFloat(input.value);
                if (!salary || salary <= 0 || !taxData) {
                    results.style.display = 'none';
                    return;
                }
                calculateTax(salary);
                results.style.display = 'block';
            }, 300);
        });
    }

    function calculateTax(grossSalary) {
        if (!taxData) return;

        var ni = taxData.nationalInsurance.employeeClass1;
        var pa = taxData.personalAllowance;

        // Personal allowance with taper
        var personalAllowance = pa.standard;
        if (grossSalary > pa.taperThreshold) {
            personalAllowance = Math.max(0, pa.standard - Math.floor((grossSalary - pa.taperThreshold) / 2));
        }

        // Income Tax calculation
        var taxableIncome = Math.max(0, grossSalary - personalAllowance);
        var totalTax = 0;
        var breakdown = [];

        // Get bands (excluding personal allowance row, we handle it ourselves)
        var bands = [
            { name: 'Basic Rate (20%)', from: 0, to: 37700, rate: 0.20 },
            { name: 'Higher Rate (40%)', from: 37700, to: 125140 - 12570, rate: 0.40 },
            { name: 'Additional Rate (45%)', from: 125140 - 12570, to: Infinity, rate: 0.45 }
        ];

        var remaining = taxableIncome;
        bands.forEach(function (band) {
            if (remaining <= 0) return;
            var bandWidth = band.to - band.from;
            var taxableInBand = Math.min(remaining, bandWidth);
            var taxInBand = taxableInBand * band.rate;
            if (taxableInBand > 0) {
                breakdown.push({
                    band: band.name,
                    income: taxableInBand,
                    tax: taxInBand
                });
            }
            totalTax += taxInBand;
            remaining -= taxableInBand;
        });

        // National Insurance
        var niTotal = 0;
        if (grossSalary > ni.primaryThreshold) {
            var niableAboveThreshold = Math.min(grossSalary, ni.upperEarningsLimit) - ni.primaryThreshold;
            niTotal += Math.max(0, niableAboveThreshold) * (ni.mainRate / 100);
            if (grossSalary > ni.upperEarningsLimit) {
                niTotal += (grossSalary - ni.upperEarningsLimit) * (ni.additionalRate / 100);
            }
        }

        var netPay = grossSalary - totalTax - niTotal;
        var monthlyNet = netPay / 12;

        // Update display
        document.getElementById('result-pa').textContent = formatCurrency(personalAllowance);
        document.getElementById('result-tax').textContent = formatCurrencyDecimal(totalTax);
        document.getElementById('result-ni').textContent = formatCurrencyDecimal(niTotal);
        document.getElementById('result-net').textContent = formatCurrencyDecimal(netPay);
        document.getElementById('result-monthly').textContent = formatCurrencyDecimal(monthlyNet);

        // Tax year label
        var calcYear = document.getElementById('calc-tax-year');
        if (calcYear && taxData.metadata) {
            calcYear.textContent = 'Tax Year ' + taxData.metadata.taxYear;
        }

        // Breakdown table
        var bhtml = '<table class="rate-table"><thead><tr><th>Band</th><th>Taxable Income</th><th>Tax</th></tr></thead><tbody>';
        breakdown.forEach(function (row) {
            bhtml += '<tr><td>' + row.band + '</td><td>' + formatCurrencyDecimal(row.income) + '</td><td>' + formatCurrencyDecimal(row.tax) + '</td></tr>';
        });
        bhtml += '<tr style="font-weight:600;background:var(--color-bg-alt)"><td>Total Income Tax</td><td></td><td>' + formatCurrencyDecimal(totalTax) + '</td></tr>';
        bhtml += '<tr><td>Employee NI</td><td></td><td>' + formatCurrencyDecimal(niTotal) + '</td></tr>';
        bhtml += '<tr style="font-weight:600;background:var(--color-primary);color:#fff"><td>Total Deductions</td><td></td><td>' + formatCurrencyDecimal(totalTax + niTotal) + '</td></tr>';
        bhtml += '</tbody></table>';

        document.getElementById('tax-breakdown-table').innerHTML = bhtml;
    }

    // ---- Date Formatter ----
    function formatDate(dateStr) {
        var d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    }

})();
