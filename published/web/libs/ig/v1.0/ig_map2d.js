//==========================================================================
class Tig_map_tree_node
{
//--------------------------------------------------------------------------
  constructor(root, name, caption) 
  {
    this.root = (root == null) ? this : root;
    this.name = name;
    this.caption = caption;
    this.check_box_state = 1;
    this.nodes = [];
    this.ig_layer2d = null;
  }
//--------------------------------------------------------------------------
  state_to_element()
  {
    let checkbox = document.getElementById(this.name);
    switch(this.check_box_state)
    {
    case 0: 
      checkbox.indeterminate = true;
      break;
    case 1:
      checkbox.indeterminate = false;
      checkbox.checked = true;
      break;   
    case -1:
      checkbox.indeterminate = false;
      checkbox.checked = false;
      break;   
    } // switch 
  }
//--------------------------------------------------------------------------
  update_check_box_state()
  {
    if (this.ig_layer2d != null)
    {
      this.check_box_state = this.ig_layer2d.get_visible3state();
    }
    else
    {
      if (this.nodes.length > 0)
      {
        let yes = 0;
        let not = 0;  
        for(let node of this.nodes)
        {
          let state = node.update_check_box_state(); 
          switch(state)
          {
          case -1:
            not++;
            break;  
          case 0:
            yes++;
            not++; 
            break;  
          case 1:
            yes++;
            break;  
          } // switch 
          if ((yes > 0) && (not > 0))   
            break; 
        } // for
        let result = 0; 
        if ((yes > 0) && (not == 0))   
          result = 1; 
        if ((yes == 0) && (not > 0))   
          result = -1; 
        this.check_box_state = result;       
      } // if
    } // if
    this.state_to_element();
    return this.check_box_state;
  } 
//--------------------------------------------------------------------------
  set_bool_state(flag)
  {
    if (this.nodes.length == 0)
    {
      this.check_box_state = flag ? 1 : -1;
      if (this.ig_layer2d != null)
        this.ig_layer2d.set_visible(flag);
    }
    else
    {  
      for(let node of this.nodes)
      {
        node.set_bool_state(flag);    
      } // for      
    } // if
  } 
//--------------------------------------------------------------------------
  toggle_state()
  {
    if (this.check_box_state < 0)
    {
      this.set_bool_state(true);
    }
    else
    {
      this.set_bool_state(false);
    } // if
    this.root.update_check_box_state();
  } 
//--------------------------------------------------------------------------
  add_node(caption) 
  {
    let node_name = this.name + this.nodes.length;
    let node = new Tig_map_tree_node(this.root, node_name, caption);
    this.nodes.push(node);
    return node;
  }
//--------------------------------------------------------------------------
  make_html()
  {
    let result = ``;
    if (this.nodes.length==0)
    {
      result = `
        <li>
          <span class="ig_tv_space"></span>
          <input class="w3-check" id="${this.name}" type="checkbox" checked="checked">
          <label for="${this.name}">${this.caption}</label>
        </li>`;
    }
    else  
    {
      result = `
        <li>  
          <span class="ig_tv_caret"></span>
          <input class="w3-check" id="${this.name}" type="checkbox" checked="checked">
          <label for="${this.name}">${this.caption}</label>`;
      result += `<ul class = "ig_tv_nested">`;
      for(let node of this.nodes)
      {
         result += node.make_html();
      } // for   
      result += `</ul>`;
      result += `</li>`; 
    } // if  
    return result;  
  }
//--------------------------------------------------------------------------
  make_callback()
  { 
    let element = document.getElementById(this.name);
    element.onclick = () => {this.on_check_box_click();};
    for(let node of this.nodes)
    {
      node.make_callback();
    } // for   
  }
//--------------------------------------------------------------------------
  on_check_box_click()
  {
    //alert(this.name);
    this.toggle_state();
  }
//--------------------------------------------------------------------------
}
//==========================================================================
class Tig_map_tree
{
//--------------------------------------------------------------------------
  constructor(name) 
  {
    this.name = name;
    this.nodes = [];
  }
//--------------------------------------------------------------------------
  add_node(caption) 
  {
    let node_name = this.name + this.nodes.length;
    let node = new Tig_map_tree_node(null, node_name, caption);
    this.nodes.push(node);
    return node;
  }
//--------------------------------------------------------------------------
  make_html() 
  {
    let result = "";
    if (this.nodes.length > 0)
    {
      result += "<ul>";
      for(let node of this.nodes)
      {
         result += node.make_html();
      } // for   
      result += "</ul>";
    } // if  
    return result;
  }
//--------------------------------------------------------------------------
  make_callback()
  {
    for(let node of this.nodes)
    {
      node.make_callback();
    } // for   
  }   
//--------------------------------------------------------------------------
  fill_html_element(element_id)
  {
    const elem = document.getElementById(element_id);
    elem.innerHTML = this.make_html();
    this.make_callback();
    ig_tree_view_init();
  }
//--------------------------------------------------------------------------
  update()
  {
    for(let node of this.nodes)
    {
      node.update_check_box_state();
    } // for   
  }
//--------------------------------------------------------------------------
  debug_init()
  {
    let node1 = this.add_node("caption1");
    /*let node11 = */node1.add_node("caption1.1");
    /*let node12 = */node1.add_node("caption1.2");
    /*let node13 = */node1.add_node("caption1.3");
    let node2 = this.add_node("caption2");
    /*let node21 = */node2.add_node("caption2.1");
    /*let node22 = */node2.add_node("caption2.2");
    /*let node3 = */this.add_node("caption3");
    let node4 = this.add_node("caption4");
    let node41 = node4.add_node("caption4.1");
    /*let node411 = */node41.add_node("caption4.1.1");
    /*let node412 = */node41.add_node("caption4.1.2");
    /*let node42 = */node4.add_node("caption4.2");
  }
//--------------------------------------------------------------------------
}
//==========================================================================
//--------------------------------------------------------------------------
const ig_geom_type_nil = 0;
const ig_geom_type_pnt = 1;
const ig_geom_type_pln = 2;
const ig_geom_type_pgn = 3;
//--------------------------------------------------------------------------
//==========================================================================
class Tig_json_layer2d
{
//--------------------------------------------------------------------------
  constructor(json_obj, json_filename, ig_geom_type)
  {
    this.json_obj = json_obj;
    this.json_filename = json_filename;  
	this.ig_geom_type = ig_geom_type;
    this.ol_layer = null;	
  } 
//--------------------------------------------------------------------------
  connect_open_layers(ol_map, max_zoom, projection, visible)
  {
    let geo_obj = null;
    if (typeof this.json_obj != "undefined")
        geo_obj = this.json_obj;
    let json_source = null;
    if (!geo_obj)
    { 
      json_source = new ol.source.Vector({
        url: this.json_filename,
        format: new ol.format.GeoJSON(),
        projection: projection,
      });
    }
    else
    {
      json_source = new ol.source.Vector({
        features: new ol.format.GeoJSON().readFeatures(geo_obj),
        projection: projection,
      });
    } // if 
    let ol_style = new ol.style.Style({
      image: new ol.style.Circle({
        radius: 6,
        fill: new ol.style.Fill({
          color: 'rgba(0, 0, 255, 0.0)',
        }),
      }),
      fill: new ol.style.Fill({
        color: 'rgba(255, 0, 0, 0.0)',
      }),
      stroke: new ol.style.Stroke({
        color: 'rgba(0, 255, 0, 0.01)',
        width: 3,
      }),
    });
    this.ol_layer = new ol.layer.Vector({
      source: json_source,
      visible: visible,
      style: function (feature) {
        let name = feature.get('WP_NAME');
        if (!name)
          name = '';
        let txt = ol_style.getText();
        if (txt)
          txt.setText(name.trim());
        return ol_style;
      }
    });	  
    ol_map.addLayer(this.ol_layer);
  }
//--------------------------------------------------------------------------
  set_visible(flag)
  {
    this.ol_layer.setVisible(flag);  
  }
//--------------------------------------------------------------------------
  test_layer_geom_type(ol_layer, geom_type)
  {
	  return ((this.ig_geom_type == geom_type) &&
	          (this.ol_layer === ol_layer));
  }
//--------------------------------------------------------------------------
}
//==========================================================================
class Tig_base_layer2d
{
//--------------------------------------------------------------------------
  constructor(caption)
  {
    this.caption = caption;
    this.show_in_tree_flag = true;
  }  
//--------------------------------------------------------------------------
  set_show_in_tree_flag(value)
  {
    this.show_in_tree_flag = value;
  }
//--------------------------------------------------------------------------
}
//==========================================================================
class Tig_group_layer2d extends Tig_base_layer2d
{
//--------------------------------------------------------------------------
  constructor(caption)
  {
    super(caption);
    this.layers = [];
  }
//--------------------------------------------------------------------------
  add_group_layer2d(caption)
  {
    let result = new Tig_group_layer2d(caption);
    this.layers.push(result);
    return result;
  }
//--------------------------------------------------------------------------
  add_open_layer2d(caption, tile_path, visible = false)
  {
    let result = new Tig_open_layer2d(caption, tile_path, visible);
    this.layers.push(result);
    return result;
  }
//--------------------------------------------------------------------------
  connect_open_layers(ol_map, max_zoom, projection)
  {
    for(let layer of this.layers)
    {
      layer.connect_open_layers(ol_map, max_zoom, projection);
    } // for 
  }
//--------------------------------------------------------------------------
  connect_open_json_layers(ol_map, max_zoom, projection, ig_geom_type)
  {
    for(let layer of this.layers)
    {
      layer.connect_open_json_layers(ol_map, 
	                                   max_zoom, 
									                   projection, 
									                   ig_geom_type);
    } // for 
  }
//--------------------------------------------------------------------------
  connect_tree_node(tree_node)
  {
    for (let i=this.layers.length-1; i>=0; i--)
    {
      let layer = this.layers[i];
      if (layer.show_in_tree_flag)
      {
        let child_node = tree_node.add_node(layer.caption); 
        layer.connect_tree_node(child_node);
      } // if
    } // for 
  }
//--------------------------------------------------------------------------
  test_layer_geom_type(ol_layer, geom_type)
  {
    let result = false;
    for(let layer of this.layers)
    {
      if (layer.test_layer_geom_type(ol_layer, geom_type))
	    {
        result = true;
		    break;
	    } // if
    } // for 
   	return result;
  }
//--------------------------------------------------------------------------
  get_visible3state()
  {
    let result = 0;
    if (this.layers.length > 0)
    {
      let yes = 0;
      let not = 0;  
      for(let layer of this.layers)
      {
        let state = layer.get_visible3state(); 
        switch(state)
        {
        case -1:
          not++;
          break;  
        case 0:
          yes++;
          not++; 
          break;  
        case 1:
          yes++;
          break;  
        } // switch 
        if ((yes > 0) && (not > 0))   
          break; 
      } // for
      if ((yes > 0) && (not == 0))   
        result = 1; 
      if ((yes == 0) && (not > 0))   
        result = -1; 
    } // if
    return result;
  }
//--------------------------------------------------------------------------
}
//==========================================================================
class Tig_open_layer2d extends Tig_base_layer2d
{
//--------------------------------------------------------------------------
  constructor(caption, tile_path, visible)
  {
    super(caption);
    this.tile_path = tile_path;
    this.visible = visible;
    this.json_lyrs = [];
    this.ol_tile_layer = null;
  }  
//--------------------------------------------------------------------------
  add_json_layer2d(json_obj, json_filename, ig_geom_type)
  {
    let layer = new Tig_json_layer2d(json_obj, json_filename, ig_geom_type);
    this.json_lyrs.push(layer);
  }	  
//--------------------------------------------------------------------------
  add_json_pgn_layer2d(json_obj, json_filename)
  {
    this.add_json_layer2d(json_obj, json_filename, ig_geom_type_pgn);
  }
//--------------------------------------------------------------------------
  add_json_pln_layer2d(json_obj, json_filename)
  {
    this.add_json_layer2d(json_obj, json_filename, ig_geom_type_pln);
  }
//--------------------------------------------------------------------------
  add_json_pnt_layer2d(json_obj, json_filename)
  {
    this.add_json_layer2d(json_obj, json_filename, ig_geom_type_pnt);
  }
//--------------------------------------------------------------------------
  connect_open_layers(ol_map, max_zoom, projection)
  {
    let ol_tile_source = new ol.source.XYZ({
        url: this.tile_path,
        maxZoom: max_zoom,
        tileSize: 256,
        projection: projection,
              });
    this.ol_tile_layer = new ol.layer.Tile({ source: ol_tile_source,
                                             visible: this.visible,
                                           });
    map.addLayer(this.ol_tile_layer);
  }
//--------------------------------------------------------------------------
  connect_open_json_layers(ol_map, max_zoom, projection, ig_geom_type)
  {
    for(let json_lyr of this.json_lyrs)
    {
	    if (json_lyr.ig_geom_type == ig_geom_type) 	
        json_lyr.connect_open_layers(ol_map, max_zoom, projection, this.visible);	
    } // for
  } 
//--------------------------------------------------------------------------
  connect_tree_node(tree_node)
  {
    tree_node.ig_layer2d = this;
  }
//--------------------------------------------------------------------------
  set_visible(flag)
  {
    this.visible = flag;
    if (this.ol_tile_layer)
      this.ol_tile_layer.setVisible(this.visible);
    for(let lyr of this.json_lyrs)
    {
      lyr.set_visible(this.visible);	
    } // for
  }  
//--------------------------------------------------------------------------
  test_layer_geom_type(ol_layer, geom_type)
  {
    let result = false;
    for(let lyr of this.json_lyrs)
    {
      if (lyr.test_layer_geom_type(ol_layer, geom_type))	
	    {
        result = true;
		    break;
	    } // if
    } // for
	  return result;
  }
//--------------------------------------------------------------------------
  get_visible3state()
  {
    return this.visible ?  1 : -1;
  }
//--------------------------------------------------------------------------
}
//==========================================================================
class Tig_map2d extends Tig_group_layer2d
{
//--------------------------------------------------------------------------
  constructor(caption, show_info_func)
  {
    super(caption);
    this.map_tree = new Tig_map_tree(caption);
	this.feature_overlay = null;
	this.highlight_feature = null;
	this.show_info_func = show_info_func;
  } 
//--------------------------------------------------------------------------
  connect_open_layers(ol_map, max_zoom, projection)
  {
	  super.connect_open_layers(ol_map, max_zoom, projection);   
	  this.connect_open_json_layers(ol_map, 
	                                max_zoom, 
			   					                projection, 
								                  ig_geom_type_pgn);
	  this.connect_open_json_layers(ol_map, 
	                                max_zoom, 
			    					              projection, 
								                  ig_geom_type_pln);
	  this.connect_open_json_layers(ol_map, 
	                                max_zoom, 
			  					                projection, 
				  				                ig_geom_type_pnt);
	  this.connect_highlight_layer(ol_map, max_zoom, projection);							  
  }
//--------------------------------------------------------------------------
  make_highlight_style_pnt()
  {
    let highlight_style_pnt = new ol.style.Style({
      image: new ol.style.Circle({
        radius: 7,
        fill: new ol.style.Fill({
          color: 'rgba(255, 0, 0, 1.0)',
        }),
        stroke: new ol.style.Stroke({
          color: '#fff',
          width: 2,
        }),
      }),
      text: new ol.style.Text({
        font: '12px Calibri,sans-serif',
        fill: new ol.style.Fill({
          color: '#000',
        }),
        stroke: new ol.style.Stroke({
          color: '#fff',
          width: 3,
        }),
        offsetY: -10,
      }),
    });
	  return highlight_style_pnt;
  }
//--------------------------------------------------------------------------
  make_highlight_style_pln()
  {
    let highlight_style_pln = new ol.style.Style({
      stroke: new ol.style.Stroke({
        color: '#f00',
        width: 4,
      }),
      text: new ol.style.Text({
        font: '12px Calibri,sans-serif',
        fill: new ol.style.Fill({
          color: '#000',
        }),
        stroke: new ol.style.Stroke({
          color: '#fff',
          width: 3,
        }),
      }),
    });
    return highlight_style_pln;	
  }
//--------------------------------------------------------------------------
  make_highlight_style_pgn()
  {
    let highlight_style_pgn = new ol.style.Style({
      image: new ol.style.Circle({
        radius: 7,
        fill: new ol.style.Fill({
          color: 'rgba(255, 0, 0, 1.0)',
        }),
        stroke: new ol.style.Stroke({
          color: '#fff',
          width: 2,
        }),
      }),
      stroke: new ol.style.Stroke({
        color: '#f00',
        width: 2,
      }),
      fill: new ol.style.Fill({
        color: 'rgba(255,0,0,0.2)',
      }),
      text: new ol.style.Text({
        overflow: true,
        font: '12px Calibri,sans-serif',
        fill: new ol.style.Fill({
          color: '#000',
        }),
        stroke: new ol.style.Stroke({
          color: '#fff',
          width: 3,
        }),
      }),
    });
    return highlight_style_pgn;	
  }
//--------------------------------------------------------------------------
  connect_highlight_layer(ol_map, max_zoom, projection)
  {
    this.feature_overlay = new ol.layer.Vector({
      source: new ol.source.Vector(),
      projection: projection,
      style: (feature) => {
        let highlight_style = this.make_highlight_style_pgn();
        let feature_geom_type = feature.getGeometry().getType();
        if ((feature_geom_type == 'Point') || 
           (feature_geom_type == 'MultiPoint')) 
        {
          highlight_style = this.make_highlight_style_pnt();
        } // if    
        if ((feature_geom_type == 'LineString') ||
            (feature_geom_type == 'MultiLineString')) 
	  	{
          highlight_style = this.make_highlight_style_pln();
        } // if
        if ((feature_geom_type == 'LinearRing') ||  
            (feature_geom_type == 'Polygon') || 
            (feature_geom_type == 'Circle') ||  
            (feature_geom_type == 'MultiPolygon') |
            (feature_geom_type == 'GeometryCollection'))
        {     
          highlight_style = this.make_highlight_style_pgn();
        } // if
        if (highlight_style)
        {
          let name = feature.get('WP_NAME');
          if (!name)
            name = "";
          let txt = highlight_style.getText();
          if (txt)
            txt.setText(name.trim());
        } // if
        return highlight_style;
      },
    });
	  ol_map.addLayer(this.feature_overlay);
  }
//--------------------------------------------------------------------------
  connect_tree_layers(element_id)
  {
    for (let i=this.layers.length-1; i>=0; i--)
    {
      let layer = this.layers[i];
      if (layer.show_in_tree_flag)
      {
        let tree_node = this.map_tree.add_node(layer.caption); 
        layer.connect_tree_node(tree_node);
      } // if
    } // for 
    this.map_tree.fill_html_element(element_id);
    this.map_tree.update();
  }
//--------------------------------------------------------------------------
  feature_to_table_html(feature)
  {
    let s = '&nbsp;';
    if (feature)
    {
      s = '<table class="w3-table-all w3-small">';
      let keys = feature.getProperties();
      for(let key in keys)
      {
        if (!keys.hasOwnProperty(key))
          continue;
        if (key == 'geometry')
          continue;
        if (key == 'WP_NAME')
          continue;
        s += `<tr><td>${key}</td><td>`;
        if (key == "WP_HTML") 
		    {
          let val = feature.get(key);
          let s_add = `<a href="${val}" target="_blank">${val}</a>`;
          s += s_add;
        } else {
          s += feature.get(key);
        } // if
        s += '</td></tr>';
      } // for    
      s += '</table>';
    } // if
    return s;
  }
//--------------------------------------------------------------------------
  display_feature_info(map, pixel, clicked) 
  {
    let feature = null;
    if (!feature)
      feature = map.forEachFeatureAtPixel(
        pixel, 
        function return_feature(feature) { return feature; },
        {layerFilter: (ol_layer)=>{
			return this.test_layer_geom_type(ol_layer, ig_geom_type_pnt);}});
    if (!feature)
      feature = map.forEachFeatureAtPixel(
        pixel, 
        function return_feature(feature) { return feature; },
  	    {layerFilter: (ol_layer)=>{
			return this.test_layer_geom_type(ol_layer, ig_geom_type_pln);}});
    if (!feature)
      feature = map.forEachFeatureAtPixel(
        pixel, 
        function return_feature(feature) { return feature; },
		{layerFilter: (ol_layer)=>{
			return this.test_layer_geom_type(ol_layer, ig_geom_type_pgn);}});
    if (this.highlight_feature != feature) 
	  {  
      if (this.highlight_feature) 
        this.feature_overlay.getSource().removeFeature(this.highlight_feature);
      if (feature) 
        this.feature_overlay.getSource().addFeature(feature);
      this.highlight_feature = feature;
    } // if
	  let info_exists = (feature != null);
	  let html = this.feature_to_table_html(feature);
	  this.show_info_func(info_exists, html, clicked); 
  }
//--------------------------------------------------------------------------
  display_feature_found(feature)
  {
    if (this.highlight_feature != feature) 
    {  
      if (this.highlight_feature) 
        this.feature_overlay.getSource().removeFeature(this.highlight_feature);
      if (feature) 
        this.feature_overlay.getSource().addFeature(feature);
      this.highlight_feature = feature;
    } // if
    let info_exists = (feature != null);
    let html = this.feature_to_table_html(feature);
    this.show_info_func(info_exists, html, false); 
  } 
//--------------------------------------------------------------------------
}
//==========================================================================
