document.addEventListener('DOMContentLoaded', () => {
    fetchData();
});

const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
};

const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
};

async function fetchData() {
    try {
        const response = await fetch('/api/sales-data');
        const data = await response.json();
        
        if(data.status === 'success') {
            updateDashboard(data);
            setTimeout(() => {
                document.getElementById('loader-container').classList.add('hidden');
                document.getElementById('dashboard').classList.remove('hidden');
            }, 500);
        } else {
            console.error('Error fetching data:', data.message);
            alert('Failed to load dashboard data.');
        }
    } catch (error) {
        console.error('Fetch error:', error);
    }
}

function animateValue(obj, start, end, duration, formatFn) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 4);
        obj.innerHTML = formatFn(Math.floor(easeProgress * (end - start) + start));
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.innerHTML = formatFn(end);
        }
    };
    window.requestAnimationFrame(step);
}

function updateDashboard(data) {
    const totalSalesEl = document.getElementById('total-sales');
    const totalProfitEl = document.getElementById('total-profit');
    const avgOrderValueEl = document.getElementById('avg-order-value');

    animateValue(totalSalesEl, 0, data.kpis.totalSales, 2000, formatCurrency);
    animateValue(totalProfitEl, 0, data.kpis.totalProfit, 2000, formatCurrency);
    animateValue(avgOrderValueEl, 0, data.kpis.avgOrderValue, 2000, formatCurrency);

    document.getElementById('top-product-name').innerText = data.topProduct.name;
    document.getElementById('top-product-rev').innerText = formatCurrency(data.topProduct.revenue);
    
    document.getElementById('best-region-name').innerText = data.bestRegion.name;
    document.getElementById('best-region-rev').innerText = formatCurrency(data.bestRegion.revenue);

    const tbody = document.querySelector('#orders-table tbody');
    tbody.innerHTML = '';
    data.recentOrders.forEach(order => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${order.Order_ID}</td>
            <td>${formatDate(order.Order_Date)}</td>
            <td>${order.Product}</td>
            <td>${order.Region}</td>
            <td style="font-weight:600; color:var(--success)">${formatCurrency(order.Total_Sales)}</td>
        `;
        tbody.appendChild(tr);
    });

    renderChart(data.monthlyTrend);
    renderRegionChart(data.regionSales);
    renderCategoryChart(data.categorySales);
    renderTopProductsChart(data.topProductsChart);
}

function renderChart(trendData) {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: trendData.labels,
            datasets: [{
                label: 'Monthly Revenue',
                data: trendData.values,
                borderColor: '#3b82f6',
                backgroundColor: gradient,
                borderWidth: 3,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#3b82f6',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 2000,
                easing: 'easeOutQuart'
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 12,
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return formatCurrency(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        callback: function(value) {
                            return '₹' + (value / 1000).toLocaleString('en-IN') + 'k';
                        }
                    }
                },
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        maxRotation: 45,
                        minRotation: 45
                    }
                }
            }
        }
    });
}

function renderRegionChart(regionData) {
    const ctx = document.getElementById('regionChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: regionData.labels,
            datasets: [{
                label: 'Revenue by Region',
                data: regionData.values,
                backgroundColor: 'rgba(139, 92, 246, 0.7)',
                borderColor: '#8b5cf6',
                borderWidth: 1,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 2000, easing: 'easeOutQuart' },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 12,
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    displayColors: false,
                    callbacks: {
                        label: function(context) { return formatCurrency(context.raw); }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    ticks: { color: '#94a3b8', callback: function(value) { return '$' + value / 1000 + 'k'; } }
                },
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });
}

function renderCategoryChart(categoryData) {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categoryData.labels,
            datasets: [{
                data: categoryData.values,
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(245, 158, 11, 0.8)'
                ],
                borderColor: 'rgba(30, 41, 59, 1)',
                borderWidth: 3,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 2000, easing: 'easeOutQuart' },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#f8fafc', padding: 20, font: { family: 'Outfit', size: 12 } }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 12,
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) { return formatCurrency(context.raw); }
                    }
                }
            },
            cutout: '65%'
        }
    });
}

function renderTopProductsChart(productData) {
    const ctx = document.getElementById('topProductsChart').getContext('2d');
    
    // Reverse the data to show the top product at the top of the horizontal bar chart
    const labels = productData.labels.slice().reverse();
    const values = productData.values.slice().reverse();

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Revenue by Product',
                data: values,
                backgroundColor: 'rgba(59, 130, 246, 0.7)',
                borderColor: '#3b82f6',
                borderWidth: 1,
                borderRadius: 6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 2000, easing: 'easeOutQuart' },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 12,
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    displayColors: false,
                    callbacks: {
                        label: function(context) { return formatCurrency(context.raw); }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    ticks: { color: '#94a3b8', callback: function(value) { return '$' + value / 1000 + 'k'; } }
                },
                y: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });
}
