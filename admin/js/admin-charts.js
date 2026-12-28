/**
 * Reliance Infotech — Admin Interactive Charts (Chart.js Integration)
 */
window.AdminCharts = {
  clientGrowthChart: null,
  salesCategoryChart: null,
  projectDistChart: null,

  init: function() {
    var data = window.RelianceCMS ? window.RelianceCMS.getData() : window.RelianceCMS_DefaultData;
    var analytics = data.analytics || {};
    var clients = data.clients || [];

    // Dynamically calculate category breakdown from real client dispatches
    var categoryTotals = {};
    clients.forEach(function(c) {
      (c.items || []).forEach(function(item) {
        var cat = item.category || 'Other IT Supplies';
        var qty = Number(item.quantity) || 1;
        categoryTotals[cat] = (categoryTotals[cat] || 0) + qty;
      });
    });

    var dynamicSalesByCategory = Object.keys(categoryTotals).map(function(cat) {
      return { category: cat, units: categoryTotals[cat] };
    });

    // If no client items yet, fallback gracefully
    if (dynamicSalesByCategory.length === 0) {
      dynamicSalesByCategory = analytics.salesByCategory || [
        { category: "Commercial Laptops", units: 580 },
        { category: "Network Switches & APs", units: 420 },
        { category: "CCTV & Security Gear", units: 310 },
        { category: "Online UPS & Servers", units: 170 }
      ];
    }

    // Dynamically calculate project distribution from client status/types
    var projectTypeTotals = {};
    clients.forEach(function(c) {
      var pType = c.status === 'amc-active' ? 'AMC Maintenance' :
                  c.status === 'in-progress' ? 'Under Installation' :
                  c.status === 'completed' ? 'Delivered / Handed Over' : 'Quotation & Scope';
      projectTypeTotals[pType] = (projectTypeTotals[pType] || 0) + 1;
    });

    var dynamicProjectDist = Object.keys(projectTypeTotals).map(function(type) {
      return { type: type, count: projectTypeTotals[type] };
    });

    if (dynamicProjectDist.length === 0) {
      dynamicProjectDist = analytics.projectDistribution || [
        { type: "Structured Cabling", count: 14 },
        { type: "AMC Maintenance", count: 12 },
        { type: "CCTV Surveillance", count: 8 },
        { type: "Server & Backup", count: 4 }
      ];
    }

    this.renderClientGrowth(analytics.monthlyClientGrowth || []);
    this.renderSalesByCategory(dynamicSalesByCategory);
    this.renderProjectDistribution(dynamicProjectDist);
  },

  isLightTheme: function() {
    var t = document.documentElement.getAttribute('data-theme') || 'warm-ivory';
    return t === 'corporate-light' || t === 'warm-ivory';
  },

  renderClientGrowth: function(growthData) {
    var ctx = document.getElementById('clientGrowthCanvas');
    if (!ctx) return;

    if (this.clientGrowthChart) {
      this.clientGrowthChart.destroy();
    }

    var isLight = this.isLightTheme();
    var isMobile = window.innerWidth <= 767;
    var legendColor = isLight ? '#334155' : '#d1d9e6';
    var tickColor = isLight ? '#475569' : '#8e9bb0';
    var gridColor = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.05)';
    var pointBorder = isLight ? '#ffffff' : '#0d1b2a';

    var labels = growthData.map(function(d) { return d.month; });
    var totalClients = growthData.map(function(d) { return d.clients; });
    var newClients = growthData.map(function(d) { return d.newAdded; });

    var gradientGold = ctx.getContext('2d').createLinearGradient(0, 0, 0, 260);
    gradientGold.addColorStop(0, 'rgba(212, 160, 23, 0.45)');
    gradientGold.addColorStop(1, 'rgba(212, 160, 23, 0.0)');

    this.clientGrowthChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: isMobile ? 'Active' : 'Total Active Clients',
            data: totalClients,
            borderColor: '#d4a017',
            backgroundColor: gradientGold,
            fill: true,
            tension: 0.4,
            borderWidth: isMobile ? 2 : 3,
            pointBackgroundColor: '#e8b84b',
            pointBorderColor: pointBorder,
            pointBorderWidth: 1.5,
            pointRadius: isMobile ? 2.5 : 4,
            pointHoverRadius: 5
          },
          {
            label: isMobile ? 'New' : 'New Corporate Clients Added',
            data: newClients,
            borderColor: '#0ea5e9',
            backgroundColor: 'rgba(14, 165, 233, 0.1)',
            fill: false,
            tension: 0.3,
            borderWidth: isMobile ? 1.5 : 2,
            borderDash: [4, 4],
            pointBackgroundColor: '#0ea5e9',
            pointRadius: isMobile ? 2 : 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: legendColor,
              font: { family: "'DM Sans', sans-serif", size: isMobile ? 10 : 12, weight: '600' },
              boxWidth: isMobile ? 8 : 12,
              padding: isMobile ? 8 : 12,
              usePointStyle: true
            }
          },
          tooltip: {
            backgroundColor: '#0d1b2a',
            titleColor: '#d4a017',
            bodyColor: '#ffffff',
            borderColor: 'rgba(212, 160, 23, 0.3)',
            borderWidth: 1,
            padding: 10,
            boxPadding: 5
          }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: tickColor, font: { family: "'DM Sans', sans-serif", size: isMobile ? 9 : 11 } }
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: tickColor, font: { family: "'DM Sans', sans-serif", size: isMobile ? 9 : 11 }, maxTicksLimit: isMobile ? 5 : 7 }
          }
        }
      }
    });
  },

  renderSalesByCategory: function(salesData) {
    var ctx = document.getElementById('salesCategoryCanvas');
    if (!ctx) return;

    if (this.salesCategoryChart) {
      this.salesCategoryChart.destroy();
    }

    var labels = salesData.map(function(d) { return d.category; });
    var units = salesData.map(function(d) { return d.units; });

    this.salesCategoryChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Units Sold',
          data: units,
          backgroundColor: [
            'rgba(212, 160, 23, 0.85)',
            'rgba(56, 189, 248, 0.85)',
            'rgba(16, 185, 129, 0.85)',
            'rgba(168, 85, 247, 0.85)'
          ],
          borderColor: [
            '#d4a017',
            '#38bdf8',
            '#10b981',
            '#a855f7'
          ],
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0d1b2a',
            titleColor: '#d4a017',
            bodyColor: '#ffffff',
            borderColor: 'rgba(212, 160, 23, 0.3)',
            borderWidth: 1
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: this.isLightTheme() ? '#475569' : '#8e9bb0', font: { family: "'DM Sans', sans-serif", size: 11 } }
          },
          y: {
            grid: { color: this.isLightTheme() ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: this.isLightTheme() ? '#475569' : '#8e9bb0', font: { family: "'DM Sans', sans-serif" } }
          }
        }
      }
    });
  },

  renderProjectDistribution: function(distData) {
    var ctx = document.getElementById('projectDistCanvas');
    if (!ctx) return;

    if (this.projectDistChart) {
      this.projectDistChart.destroy();
    }

    var isLight = this.isLightTheme();
    var isMobile = window.innerWidth <= 767;
    var labels = distData.map(function(d) { return d.type; });
    var counts = distData.map(function(d) { return d.count; });

    this.projectDistChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: counts,
          backgroundColor: [
            '#d4a017',
            '#38bdf8',
            '#10b981',
            '#f59e0b'
          ],
          borderColor: isLight ? '#ffffff' : '#132238',
          borderWidth: 2,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: isLight ? '#334155' : '#d1d9e6',
              font: { family: "'DM Sans', sans-serif", size: isMobile ? 9 : 11, weight: '600' },
              boxWidth: isMobile ? 7 : 10,
              padding: isMobile ? 6 : 14,
              usePointStyle: true
            }
          },
          tooltip: {
            backgroundColor: '#0d1b2a',
            titleColor: '#d4a017',
            bodyColor: '#ffffff',
            borderColor: 'rgba(212, 160, 23, 0.3)',
            borderWidth: 1,
            callbacks: {
              label: function(item) {
                return ' ' + item.label + ': ' + item.raw + ' Active Deployments';
              }
            }
          }
        },
        cutout: '70%'
      }
    });
  }
};
