(function () {

	const CATEGORICAL = ["viz-1", "viz-2", "viz-3", "viz-4", "viz-5", "viz-6", "ok"];

	const RAMP = ["viz-1", "viz-4", "viz-3", "viz-2", "viz-5"];

	const RAMP_TYPES = new Set(["pie", "donut", "percentage"]);

	function palette_for(options) {
		const base = RAMP_TYPES.has(options && options.type) ? RAMP : CATEGORICAL;
		const style = getComputedStyle(document.documentElement);
		return base.map((name) => style.getPropertyValue(`--ax-${name}`).trim());
	}

	function with_palette(options) {
		const opts = Object.assign({}, options || {});
		opts.colors = palette_for(opts);

		opts.axisOptions = Object.assign({ xAxisMode: "tick", yAxisMode: "span" }, opts.axisOptions);
		opts.barOptions = Object.assign({ spaceRatio: 0.6 }, opts.barOptions);
		opts.lineOptions = Object.assign({ hideDots: 0, dotSize: 4 }, opts.lineOptions);
		return opts;
	}

	function wrap(NativeChart) {
		if (!NativeChart || NativeChart.__afx_wrapped) return NativeChart;

		class AfintrixChart extends NativeChart {
			constructor(parent, options) {
				super(parent, with_palette(options));
			}
		}
		AfintrixChart.__afx_wrapped = true;
		return AfintrixChart;
	}

	function install() {
		let current = wrap(window.frappe.Chart);

		Object.defineProperty(window.frappe, "Chart", {
			configurable: true,
			get() {
				return current;
			},
			set(value) {
				current = wrap(value);
			},
		});
	}

	function boot() {
		if (!window.frappe) return setTimeout(boot, 40);
		install();
	}

	boot();
})();
