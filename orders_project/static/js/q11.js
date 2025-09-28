(function () {
    d3.json("/q11/data/").then(function (distribution) {
      const svgW = 950, svgH = 500;
      const margin = { top: 50, right: 30, bottom: 40, left: 80 };
      const width = svgW - margin.left - margin.right;
      const height = svgH - margin.top - margin.bottom;
  
      d3.select("#chart").selectAll("*").remove();
  
      const svg = d3.select("#chart")
        .append("svg")
        .attr("width", svgW)
        .attr("height", svgH);
  
      const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
  
      const x = d3.scaleBand()
        .domain(distribution.map(d => d.lan_mua))
        .range([0, width])
        .padding(0.2);
  
      const y = d3.scaleLinear()
        .domain([0, d3.max(distribution, d => d.so_khach)]).nice()
        .range([height, 0]);
  
      g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x));
  
      g.append("g")
        .call(d3.axisLeft(y).ticks(10));
  
      // Tooltip
      d3.selectAll(".tooltip").remove();
      const tooltip = d3.select("body").append("div")
        .attr("class","tooltip")
        .style("opacity",0);
  
      g.selectAll("rect")
        .data(distribution)
        .enter()
        .append("rect")
        .attr("x", d => x(d.lan_mua))
        .attr("y", d => y(d.so_khach))
        .attr("width", x.bandwidth())
        .attr("height", d => height - y(d.so_khach))
        .attr("fill", "#377eb8")
        .on("mouseover", (event, d) => {
          tooltip.transition().duration(200).style("opacity",1);
          tooltip.html(`
            Đã mua <b>${d.lan_mua}</b> lần<br/>
            Số lượng khách hàng: <b>${d3.format(",")(d.so_khach)}</b>
          `)
          .style("left",(event.pageX+15)+"px")
          .style("top",(event.pageY-28)+"px");
        })
        .on("mousemove", event => {
          tooltip.style("left",(event.pageX+15)+"px")
                 .style("top",(event.pageY-28)+"px");
        })
        .on("mouseout", () => tooltip.transition().duration(300).style("opacity",0));
  
      svg.append("text")
        .attr("x", svgW/2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .style("font-size","16px")
        .style("fill","#1f4e79")
        .text("Phân phối Lượt mua hàng");
  
      svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -svgH/2)
        .attr("y", 20)
        .style("text-anchor", "middle")
        .style("font-size","13px")
        .text("Số khách hàng");
    });
  })();
  