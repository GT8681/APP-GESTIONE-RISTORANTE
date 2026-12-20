const MenuItem = require('../../model/MenuItem');

const getAllMenuItems = async () => {
    return await MenuItem.find();
}

const createMenuItem = async (itemData) => {
    const newItem = new MenuItem(itemData);
    await newItem.save();
    return newItem;
}

const deleteMenuItem = async (id) => {
    return await MenuItem.findByIdAndDelete(id);
  };
  const updateMenuItem = async (id, updateData) => {
    return await MenuItem.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  };
  
  
  module.exports = { getAllMenuItems, createMenuItem, deleteMenuItem,updateMenuItem };
  

