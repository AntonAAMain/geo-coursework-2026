function ig_tree_view_init()
{
  function click_listener()
  {
    this.parentElement.querySelector(".ig_tv_nested").classList.toggle("ig_tv_active");
    this.classList.toggle("ig_tv_caret_down");
  }
  var toggler = document.getElementsByClassName("ig_tv_caret");
  for (let i = 0; i < toggler.length; i++)
  {
/*    
 Without remove element will have many listeners,
 when ig_tree_view_init() called several times
*/ 
    toggler[i].removeEventListener("click", click_listener);
    toggler[i].addEventListener("click", click_listener);
  } // for
}