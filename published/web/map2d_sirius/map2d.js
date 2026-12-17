function w3_side_bar_open() 
{
  document.getElementById("main_form").style.marginRight = "50%";
  document.getElementById("side_bar").style.width = "50%";
  document.getElementById("side_bar").style.display = "block";
  document.getElementById("open_side_bar").style.display = 'none';
}

function w3_side_bar_close() 
{
  document.getElementById("main_form").style.marginRight = "0%";
  document.getElementById("side_bar").style.display = "none";
  document.getElementById("open_side_bar").style.display = "inline-block";
}

function w3_open_tab_page(page_name) 
{
  var i;
  var x = document.getElementsByClassName("tab_pages");
  for (i = 0; i < x.length; i++) 
  {
    x[i].style.display = "none";
  }
  document.getElementById(page_name).style.display = "block";
}

function show_info(info_exists, html, clicked) 
{
  const info = document.getElementById('obj_info');
  info.innerHTML = html;
  if (clicked)
  {
    if (info_exists) 
    {
      const info_modal = document.getElementById('obj_modal_info');
      info_modal.innerHTML = html;
      document.getElementById('obj_modal_form').style.display='block';
      ig_tree_view_init();
    } // if
  } // if
}

let ig_map = new Tig_map2d("ig_map", show_info);
let ig_lr0 = ig_map.add_open_layer2d("подложка", "./1_podlozhka/{z}/{x}/{y}.png", true);
let ig_lr1 = ig_map.add_open_layer2d("маска.shp", "./2_maska_shp/{z}/{x}/{y}.png", false);
let ig_lr2 = ig_map.add_open_layer2d("газон.shp", "./3_gazon_shp/{z}/{x}/{y}.png", false);
let ig_lr3 = ig_map.add_open_layer2d("пруды.shp", "./4_prudy_shp/{z}/{x}/{y}.png", false);
let ig_lr4 = ig_map.add_open_layer2d("дома.shp", "./5_doma_shp/{z}/{x}/{y}.png", false);
let ig_lr5 = ig_map.add_open_layer2d("дороги.shp", "./6_dorogi_shp/{z}/{x}/{y}.png", false);
let ig_lr6 = ig_map.add_open_layer2d("объекты инфраструктуры.shp", "./7_ob_ekty_infrastruktury_shp/{z}/{x}/{y}.png", false);
let pgn_1_0_obj = (typeof pgn_1_0 != "undefined") ? pgn_1_0 : null;
ig_lr1.add_json_pgn_layer2d(pgn_1_0_obj, "./pgn_1_0.geojson");
let pgn_2_0_obj = (typeof pgn_2_0 != "undefined") ? pgn_2_0 : null;
ig_lr2.add_json_pgn_layer2d(pgn_2_0_obj, "./pgn_2_0.geojson");
let pgn_3_0_obj = (typeof pgn_3_0 != "undefined") ? pgn_3_0 : null;
ig_lr3.add_json_pgn_layer2d(pgn_3_0_obj, "./pgn_3_0.geojson");
let pgn_4_0_obj = (typeof pgn_4_0 != "undefined") ? pgn_4_0 : null;
ig_lr4.add_json_pgn_layer2d(pgn_4_0_obj, "./pgn_4_0.geojson");
let pln_5_0_obj = (typeof pln_5_0 != "undefined") ? pln_5_0 : null;
ig_lr5.add_json_pln_layer2d(pln_5_0_obj, "./pln_5_0.geojson");
let pnt_6_0_obj = (typeof pnt_6_0 != "undefined") ? pnt_6_0 : null;
ig_lr6.add_json_pnt_layer2d(pnt_6_0_obj, "./pnt_6_0.geojson");

 
const extent = [             4450058,              5372922,              4450976,              5373840];
const max_zoom = 5 + 1;
const projection = new ol.proj.Projection({
  code: 'integro-image',
  units: 'pixels',
  extent: extent,
});
const map = new ol.Map({
  target: 'map',
  view: new ol.View({
    projection: projection,
    center: ol.extent.getCenter(extent),
    zoom: 2,
    maxZoom: max_zoom,
  }),
});
ig_map.connect_open_layers(map, max_zoom, projection);
ig_map.connect_tree_layers("ig_tree_layers");
//map.addLayer(new ol.layer.Tile({
//                   source: new ol.source.TileDebug({
//                     projection: projection
//                   }),
//              }));

map.on('pointermove', function (evt) {
  if (evt.dragging) 
    return;
  let pixel = map.getEventPixel(evt.originalEvent);
  ig_map.display_feature_info(map, pixel, false);
});

map.on('click', function (evt) {
  ig_map.display_feature_info(map, evt.pixel, true);
});
//==========================================================================
class Tig_open_layers_map_search
{
//--------------------------------------------------------------------------
  constructor() 
  {
    this.str = "";
    this.i_layer0 = 0;
    this.i_feature0 = 0;
  }
//--------------------------------------------------------------------------
  clear()
  {
    this.str = "";
    this.i_layer = 0;
    this.i_feature = 0;
  }
//--------------------------------------------------------------------------
  set_search_str(search_str)
  {
    if (this.str !== search_str)
    {
      this.str = search_str;
      this.i_layer = 0;
      this.i_feature = 0;
    } // if  
  }
//--------------------------------------------------------------------------
  set_position(pos_layer, pos_feature)
  {
    this.i_layer = pos_layer;
    this.i_feature = pos_feature;
  } 
//--------------------------------------------------------------------------
  find(ol_map, search_str)
  {
    let feature_found = null;
    this.set_search_str(search_str);
    let str_find = search_str.toLowerCase();
    let layers = ol_map.getLayers();
    let n_layer = layers.getLength();
    let i_feature0 = this.i_feature;    
    for(let i_layer = this.i_layer0; i_layer<n_layer; ++i_layer)
    {
      let layer = layers.item(i_layer);
      if (!(layer instanceof ol.layer.Vector))
        continue;  
      if (!layer.getVisible())
        continue;  
      let features = layer.getSource().getFeatures();
      for (let i = i_feature0; i < features.length; i++) 
      {
        let feature = features[i];
        let keys = feature.getProperties();
        for(let key in keys)
        {
          if (key == 'geometry')
            continue;
          let val = feature.get(key);
          if (val.trim().toLowerCase().includes(str_find))
          {
            feature_found = feature;
            this.set_position(i_layer, i+1); 
            break;   
          } // if
        } // for
        i_feature0 = 0; 
        if (feature_found)
          break;
      } // for
      if (feature_found)
        break;
    } // for
    return feature_found;  
  }
//--------------------------------------------------------------------------
}
//==========================================================================
//--------------------------------------------------------------------------
let ig_search = new Tig_open_layers_map_search();
//
function search_object(search_str)
{
  let feature_found = ig_search.find(map, search_str);
  ig_map.display_feature_found(feature_found);
  if (!feature_found)
  { 
    alert("Ничего не найдено"); 
    ig_search.clear();
  } // if
}
//--------------------------------------------------------------------------
//==========================================================================
function init_map_size() {
  const head_elem = document.getElementById('header');
  const foot_elem = document.getElementById('footer');
  
  const map_height = window.innerHeight - 
    head_elem.offsetHeight - foot_elem.offsetHeight - 1;
  
  const map = document.getElementById('map');
  map.setAttribute('style', `height:${map_height}px`);
}

window.addEventListener('load', init_map_size);
window.addEventListener('resize', init_map_size);
