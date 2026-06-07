import { TextContent } from '../model/Content';

export const listTextContents = async (skip: number, itemsPerPage: number) => {
  const contents = await TextContent.find()
    .sort({ _id: 1 })
    .skip(skip)
    .limit(itemsPerPage);

  return contents.map((doc, index) => {
    const obj = doc.toObject();
    return {
      ...obj,
      sequence_number: skip + index + 1
    };
  });
};

export const getTextContentById = async (id: string) => {
  return await TextContent.findById(id);
};

export const createTextContent = async (name: string, description: string, text: string) => {
  const newContent = new TextContent({
    name,
    description,
    text
  });
  await newContent.save();
  return newContent;
};
