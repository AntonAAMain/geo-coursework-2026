'use strict';

const vtkMath = vtk.Common.Core.vtkMath;
const vtkScalarsToColors  = vtk.Common.Core.vtkScalarsToColors;
const { ScalarMappingTarget } = vtkScalarsToColors;

const VTK_STRING_HASH = "Uint32Array";

function vtkRangeLookupTableInit(publicAPI, model) {
  model.classHierarchy.push('vtkRangeLookupTable');

  publicAPI.setRanges = (ranges) => {
    model.ranges = ranges;
    model.buildTime.modified();

    publicAPI.setRange(ranges.min ,
                       ranges.max);
    publicAPI.modified();
  };

  publicAPI.isOpaque = () => {
    return true;
  };

  publicAPI.getNumberOfAvailableColors = () => {
    return 256;
  };

  publicAPI.mapScalarsThroughTable = (input,
                                      output,
                                      outFormat,
                                      inOffset) => {
    if (outFormat === ScalarMappingTarget.RGBA ||
        outFormat === ScalarMappingTarget.RGB) {
      const length = input.getNumberOfTuples();

      const inIncr = input.getNumberOfComponents();
      const outIncr = output.getNumberOfComponents();

      const inputV = input.getData();
      const outputV = output.getData();

      for (let i = 0; i < length; ++i) {
        const cptr = publicAPI.colorLookup(
          inputV[i * inIncr + inOffset]);

        for (let j = 0; j < outIncr; ++j) {
          outputV[i * outIncr + j] = cptr[j];
        }
      }
    }
  };

  publicAPI.colorLookup = (val) => {
    if (vtkMath.isNan(val)) {
      return [0, 0, 0, 0];
    }
    else if (val <= model.ranges.min) {
      return model.ranges.min_rgba;
    }
    else if (val >= model.ranges.max) {
      return model.ranges.max_rgba;
    }
    for (const item of model.ranges.items) {
      if (val >= item.min && val < item.max) {
        return item.rgba;
      }
    }
    return model.ranges.other_rgba;
  };
}

function vtkRangeLookupTableExtend(publicAPI, model, initialValues = {}) {
  Object.assign(model, initialValues);

  // Inheritance
  vtkScalarsToColors.extend(publicAPI, model, initialValues);

  model.ranges = null;

  model.buildTime = {};
  vtk.macro.obj(model.buildTime);

  // Object specific methods
  vtkRangeLookupTableInit(publicAPI, model);
}

function vtkValueLookupTableInit(publicAPI, model) {
  model.classHierarchy.push('vtkValueLookupTable');

  publicAPI.setValues = (values) => {
    model.values = values;
    model.buildTime.modified();

    /*publicAPI.setRange(values.min ,
                       values.max);*/
    publicAPI.modified();
  };

  publicAPI.isOpaque = () => {
    return true;
  };

  publicAPI.getNumberOfAvailableColors = () => {
    return 256;
  };

  publicAPI.mapScalarsThroughTable = (input,
                                      output,
                                      outFormat,
                                      inOffset) => {
    if (outFormat === ScalarMappingTarget.RGBA ||
        outFormat === ScalarMappingTarget.RGB) {      
      const dtype = input.getDataType();             
      const length = input.getNumberOfTuples();

      const inIncr = input.getNumberOfComponents();
      const outIncr = output.getNumberOfComponents();

      const inputV = input.getData();
      const outputV = output.getData();

      for (let i = 0; i < length; ++i) {
        const cptr = publicAPI.colorLookup(
          inputV[i * inIncr + inOffset], dtype);

        for (let j = 0; j < outIncr; ++j) {
          outputV[i * outIncr + j] = cptr[j];
        }
      }
    }
  };

  publicAPI.colorLookup = (val, dtype) => {
    if (vtkMath.isNan(val)) {
      return [0, 0, 0, 0];
    }
    if (dtype == VTK_STRING_HASH) {
      for (const item of model.values.items) {
        if (val == item.hash) {
          return item.rgba;
        }
      }
    }
    else {
      for (const item of model.values.items) {
        if (val == item.text) {
          return item.rgba;
        }
      }
    }
    return model.values.other_rgba;
  };
}

function vtkValueLookupTableExtend(publicAPI, model, initialValues = {}) {
  Object.assign(model, initialValues);

  // Inheritance
  vtkScalarsToColors.extend(publicAPI, model, initialValues);

  model.values = null;

  model.buildTime = {};
  vtk.macro.obj(model.buildTime);

  // Object specific methods
  vtkValueLookupTableInit(publicAPI, model);
}

const vtkext = {
  vtkRangeLookupTable: {
    extend: vtkRangeLookupTableExtend,
    newInstance: vtk.macro.newInstance(vtkRangeLookupTableExtend, 'vtkRangeLookupTable')
  },

  vtkValueLookupTable: {
    extend: vtkValueLookupTableExtend,
    newInstance: vtk.macro.newInstance(vtkValueLookupTableExtend, 'vtkValueLookupTable')
  }
};
