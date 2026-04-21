// services/setting.service.js
import { SettingModel} from "../models/index.js";
import logger from "../utils/logger.js";
import { logCreate, logUpdate, logDelete } from "../utils/activityLogger.js";

/**
 * جلب جميع الإعدادات
 */
export const getAllSettings = async (filters = {}) => {
  const where = {};

  // Search by key or description
  if (filters.search) {
    where.OR = [
      { key: { contains: filters.search } },
      { description: { contains: filters.search } },
    ];
  }

  const [settings, total] = await Promise.all([
    SettingModel.findAll({ where }),
    SettingModel.count(where),
  ]);

  return {
    settings,
    total,
  };
};

/**
 * جلب إعداد حسب المعرف
 */
export const getSettingById = async (id) => {
  const setting = await SettingModel.findById(id);

  if (!setting) {
    const error = new Error("الإعداد غير موجود");
    error.statusCode = 404;
    throw error;
  }

  return setting;
};

/**
 * جلب إعداد حسب المفتاح
 */
export const getSettingByKey = async (key) => {
  const setting = await SettingModel.findByKey(key);

  if (!setting) {
    const error = new Error("الإعداد غير موجود");
    error.statusCode = 404;
    throw error;
  }

  return setting;
};

/**
 * إنشاء إعداد جديد
 */
export const createSetting = async (data, req = null) => {
  // Check if key already exists
  const existingSetting = await SettingModel.findByKey(data.key);
  if (existingSetting) {
    const error = new Error("المفتاح موجود بالفعل");
    error.statusCode = 400;
    throw error;
  }

  const setting = await SettingModel.create(data);

  logger.info("Setting created", { setting_id: setting.id, key: setting.key });
  // تسجيل النشاط
  if (req) {
    await logCreate(req, "setting", setting.id, setting, `Setting-${setting.key}`);
  }
  return setting;
};

/**
 * تحديث إعداد
 */
export const updateSetting = async (id, data, userId, req = null) => {
  // Check if exists
  const existingSetting = await getSettingById(id);
  // If updating key, check if it's unique
  if (data.key) {
    const settingWithSameKey = await SettingModel.findByKey(data.key);
    if (settingWithSameKey && settingWithSameKey.id !== id) {
      const error = new Error("المفتاح موجود بالفعل");
      error.statusCode = 400;
      throw error;
    }
  }

  const updatedSetting = await SettingModel.updateById(id, data, userId);

  logger.info("Setting updated", { setting_id: id });
  // تسجيل النشاط
  if (req) {
    await logUpdate(req, "setting", id, existingSetting, updatedSetting, `Setting-${updatedSetting.key}`);
  }
  return updatedSetting;
};

/**
 * تحديث إعداد حسب المفتاح
 */
export const updateSettingByKey = async (key, data, userId, req = null) => {
  // Check if exists
  const existingSetting = await getSettingByKey(key);

  const updatedSetting = await SettingModel.updateByKey(key, data, userId);

  logger.info("Setting updated by key", { key });
  // تسجيل النشاط
  if (req) {
    await logUpdate(req, "setting", updatedSetting.id, existingSetting, updatedSetting, `Setting-${updatedSetting.key}`);
  }
  return updatedSetting;
};

/**
 * حذف إعداد
 */
export const deleteSetting = async (id, req = null) => {
  // Check if exists
  const existingSetting = await getSettingById(id);

  await SettingModel.deleteById(id);

  logger.info("Setting deleted", { setting_id: id });
  // تسجيل النشاط
  if (req) {
    await logDelete(req, "setting", id, existingSetting, `Setting-${existingSetting.key}`);
  }
  return { message: "تم حذف الإعداد بنجاح" };
};

/**
 * إنشاء أو تحديث إعداد (upsert)
 */
export const upsertSetting = async (key, data, req = null) => {
  const setting = await SettingModel.upsert(key, data);

  logger.info("Setting upserted", { key });
  // تسجيل النشاط
  if (req) {
    await logUpdate(req, "setting", setting.id, setting, `Setting-${setting.key}`);
  }
  return setting;
};
