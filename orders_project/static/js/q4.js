// File: orders/static/js/q4.js
(function () {
  d3.json("/q4/data/").then(function (rawData) {
    if (!rawData || !rawData.length) {
      d3.select("#chart").selectAll("*").remove();
      d3.select("#chart")
        .append("text")
        .attr("x", 20)
        .attr("y", 20)
        .text("Không có dữ liệu để hiển thị.");
      return;
    }

    const order = [1, 2, 3, 4, 5, 6, 0]; // Mon..Sun
    const labelMap = {
      1: "Thứ Hai", 2: "Thứ Ba", 3: "Thứ Tư",
      4: "Thứ Năm", 5: "Thứ Sáu", 6: "Thứ Bảy", 0: "Chủ Nhật"
    };

    const data = order.map(idx => {
      const v = rawData.find(d => Number(d.weekday) === idx);
      return v
        ? { idx, day: labelMap[idx], avgTien: +v.avgTien, avgSL: +v.avgSL }
        : { idx, day: labelMap[idx], avgTien: 0, avgSL: 0 };
    });

    // --- Layout ---
    const margin = { top: 50, right: 40, bottom: 60, left: 120 };
    const svgW = 1100, svgH = 600;
    const width = svgW - margin.left - margin.right;
    const height = svgH - margin.top - margin.bottom;

    const root = d3.select("#chart");
    root.selectAll("*").remove();
    root.attr("width", svgW).attr("height", svgH);

    const svg = root.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
      .domain(data.map(d => d.day))
      .range([0, width])
      .padding(0.25);

    const yMax = d3.max(data, d => d.avgTien) || 0;
    const y = d3.scaleLinear()
      .domain([0, Math.max(yMax, 1)])
      .nice()
      .range([height, 0]);

    const color = d3.scaleOrdinal(d3.schemeTableau10).domain(data.map(d => d.day));

    const fmt = d3.format(",");

    // Axes
    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .style("font-size", "13px");

    // Trục Y: hiển thị dạng rút gọn theo triệu (M)
    svg.append("g")
      .call(d3.axisLeft(y)
        .ticks(10)
        .tickFormat(d => (d / 1e6) + "M"))
      .selectAll("text")
      .style("font-size", "12px");

    // Tooltip
    d3.select("body").selectAll("div.tooltip").remove();
    const tooltip = d3.select("body").append("div")
      .attr("class", "tooltip")
      .style("position", "absolute")
      .style("pointer-events", "none")
      .style("padding", "8px")
      .style("background", "rgba(255,255,255,0.95)")
      .style("border", "1px solid #ccc")
      .style("border-radius", "6px")
      .style("box-shadow", "0 4px 12px rgba(0,0,0,0.08)")
      .style("visibility", "hidden")
      .style("font-size", "13px")
      .style("color", "#000");

    // Bars
    svg.selectAll("rect.bar")
      .data(data)
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("x", d => x(d.day))
      .attr("y", d => y(d.avgTien))
      .attr("width", x.bandwidth())
      .attr("height", d => height - y(d.avgTien))
      .attr("fill", d => color(d.day))
      .on("mouseover", (event, d) => {
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.day}</strong><br/>
                 Doanh số TB: ${fmt(d.avgTien)} VND<br/>
                 Số lượng bán TB: ${d3.format(",")(Math.round(d.avgSL))} SKUs`);
      })
      .on("mousemove", (event) => {
        tooltip.style("top", (event.pageY - 48) + "px")
               .style("left", (event.pageX + 12) + "px");
      })
      .on("mouseout", () => tooltip.style("visibility", "hidden"));

    // Labels above bars
    svg.selectAll("text.bar-label")
      .data(data)
      .enter()
      .append("text")
      .attr("class", "bar-label")
      .attr("x", d => x(d.day) + x.bandwidth() / 2)
      .attr("y", d => y(d.avgTien) - 6)
      .attr("text-anchor", "middle")
      .style("font-size", "12px")
      .style("fill", "#111827")
      .text(d => d.avgTien ? `${fmt(d.avgTien)} VND` : "");

    // Title
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", -18)
      .attr("text-anchor", "middle")
      .style("font-size", "18px")
      .style("font-weight", "700")
      .style("fill", "#2563eb")
      .text("Doanh số bán hàng trung bình theo Ngày trong tuần");
  }).catch(err => {
    console.error("Lỗi khi fetch /q4/data/:", err);
    d3.select("#chart").selectAll("*").remove();
    d3.select("#chart").append("text").text("Không thể tải dữ liệu (xem console).");
  });
})();
