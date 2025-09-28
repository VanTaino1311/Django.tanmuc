(async function () {
    // =========================
    // FETCH DATA TỪ DJANGO API
    // =========================
    const raw = await fetch("/q10/data/").then(res => res.json());
  
    const monthLabels = ["T01","T02","T03","T04","T05","T06","T07","T08","T09","T10","T11","T12"];
  
    // Chuẩn hóa dữ liệu
    const rows = raw.map(r => ({
      maDon: r.maDon,
      nhom: `[${r.maNhom}] ${r.tenNhom}`,
      hang: `[${r.maHang}] ${r.tenHang}`,
      date: new Date(r.date)
    })).filter(d => d.maDon && d.date instanceof Date && !isNaN(d.date));
  
    // =========================
    // TÍNH TOÁN
    // =========================
    const groupMonth = new Map();     // Map<group, Map<month, Set<don>>>
    const groupItemMonth = new Map(); // Map<group, Map<item, Map<month, Set<don>>>>
  
    rows.forEach(r => {
      const m = r.date.getMonth(); // 0..11
  
      if (!groupMonth.has(r.nhom)) groupMonth.set(r.nhom, new Map());
      if (!groupMonth.get(r.nhom).has(m)) groupMonth.get(r.nhom).set(m, new Set());
      groupMonth.get(r.nhom).get(m).add(r.maDon);
  
      if (!groupItemMonth.has(r.nhom)) groupItemMonth.set(r.nhom, new Map());
      const imap = groupItemMonth.get(r.nhom);
      if (!imap.has(r.hang)) imap.set(r.hang, new Map());
      if (!imap.get(r.hang).has(m)) imap.get(r.hang).set(m, new Set());
      imap.get(r.hang).get(m).add(r.maDon);
    });
  
    let df = [];
    for (const [nhom, itemsMap] of groupItemMonth.entries()) {
      for (const [hang, monthMap] of itemsMap.entries()) {
        for (let mi = 0; mi < 12; mi++) {
          const numerator = (monthMap.get(mi) || new Set()).size;
          const denom = (groupMonth.get(nhom)?.get(mi) || new Set()).size;
          const pct = denom > 0 ? numerator / denom * 100 : 0;
          df.push({ nhom, hang, monthIndex: mi, thang: monthLabels[mi], soDon: numerator, xacsuat: pct });
        }
      }
    }
  
    if (df.length === 0) {
      d3.select("#dashboard").append("p").text("Không có dữ liệu hợp lệ.");
      return;
    }
  
    // =========================
    // TOOLTIP
    // =========================
    const tooltip = d3.select("body").append("div")
      .attr("class","tooltip")
      .style("opacity",0)
      .style("position","absolute")
      .style("background","#fff")
      .style("border","1px solid #ccc")
      .style("padding","8px")
      .style("border-radius","4px")
      .style("font-size","13px")
      .style("pointer-events","none")
      .style("color","#000");
  
    // =========================
    // VẼ DASHBOARD
    // =========================
    const nhomList = ["[BOT] Bột","[SET] Set trà","[THO] Trà hoa","[TMX] Trà mix","[TTC] Trà củ, quả sấy"];
    const dashboard = d3.select("#dashboard");
  
    nhomList.forEach(nhom => {
      const groupData = df.filter(d => d.nhom === nhom);
      if (groupData.length === 0) return;
  
      const container = dashboard.append("div")
        .attr("class","chart-container")
        .style("border","1px solid #e5e7eb")
        .style("padding","10px")
        .style("border-radius","6px")
        .style("background","#fff");
  
      container.append("h3")
        .style("text-align","center")
        .style("color","#1f4e79")
        .text(nhom);
  
      const svgW = 420, svgH = 280;
      const margin = { top: 20, right: 20, bottom: 30, left: 45 };
      const width = svgW - margin.left - margin.right;
      const height = svgH - margin.top - margin.bottom;
  
      const svg = container.append("svg")
        .attr("width", svgW)
        .attr("height", svgH)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
  
      const x = d3.scalePoint()
        .domain(monthLabels)
        .range([0, width])
        .padding(0.5);
  
      const y = d3.scaleLinear()
        .domain([0, d3.max(groupData, d => d.xacsuat)]).nice()
        .range([height, 0]);
  
      svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x));
  
      svg.append("g")
        .call(d3.axisLeft(y).tickFormat(d => d + "%"));
  
      const items = Array.from(new Set(groupData.map(d => d.hang)));
      const color = d3.scaleOrdinal(d3.schemeTableau10).domain(items);
  
      const line = d3.line()
        .x(d => x(d.thang))
        .y(d => y(d.xacsuat))
        .curve(d3.curveMonotoneX);
  
      d3.group(groupData, d => d.hang).forEach((series, hang) => {
        const s = series.sort((a,b) => a.monthIndex - b.monthIndex);
        svg.append("path")
          .datum(s)
          .attr("fill","none")
          .attr("stroke", color(hang))
          .attr("stroke-width", 2)
          .attr("d", line);
  
        svg.selectAll(null)
          .data(s)
          .enter()
          .append("circle")
          .attr("cx", d => x(d.thang))
          .attr("cy", d => y(d.xacsuat))
          .attr("r", 3)
          .attr("fill", color(hang))
          .on("mouseover", (event,d) => {
            tooltip.transition().duration(150).style("opacity",1);
            tooltip.html(`
              <b>Mặt hàng:</b> ${d.hang}<br/>
              <b>Nhóm hàng:</b> ${d.nhom}<br/>
              <b>Tháng:</b> ${d.thang}<br/>
              <b>SL Đơn Bán:</b> ${d3.format(",")(d.soDon)}<br/>
              <b>Xác suất:</b> ${d.xacsuat.toFixed(1)}%
            `)
            .style("left",(event.pageX+15)+"px")
            .style("top",(event.pageY-28)+"px");
          })
          .on("mousemove", event => {
            tooltip.style("left",(event.pageX+15)+"px")
                   .style("top",(event.pageY-28)+"px");
          })
          .on("mouseout", () => tooltip.transition().duration(200).style("opacity",0));
      });
    });
  })();
  