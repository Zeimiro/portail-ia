const fs = require("node:fs");
const path = require("node:path");

function isSecureServiceUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash;
  } catch {
    return false;
  }
}

function isValidService(service, providersById) {
  if (
    !service ||
    typeof service.id !== "string" ||
    typeof service.name !== "string" ||
    service.name.length === 0 ||
    service.name.length > 40 ||
    typeof service.url !== "string" ||
    !isSecureServiceUrl(service.url)
  ) {
    return false;
  }

  if (service.providerId) {
    const provider = providersById.get(service.providerId);
    return Boolean(provider && service.url === provider.url && service.name === provider.name);
  }
  return true;
}

function createServicesStore(servicesFile, providersById) {
  function read() {
    let services;
    try {
      services = JSON.parse(fs.readFileSync(servicesFile, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") {
        return [];
      }
      throw error;
    }

    if (!Array.isArray(services) || services.some((service) => !isValidService(service, providersById))) {
      throw new Error("The saved AI list is invalid.");
    }

    if (new Set(services.map((service) => service.id)).size !== services.length) {
      throw new Error("The saved AI list contains duplicate entries.");
    }
    return services;
  }

  function save(services) {
    if (
      !Array.isArray(services) ||
      services.some((service) => !isValidService(service, providersById)) ||
      new Set(services.map((service) => service.id)).size !== services.length
    ) {
      throw new Error("The AI list contains invalid entries.");
    }

    fs.mkdirSync(path.dirname(servicesFile), { recursive: true });
    const temporaryFile = `${servicesFile}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(services, null, 2), "utf8");
    fs.renameSync(temporaryFile, servicesFile);
    return services;
  }

  return { read, save };
}

module.exports = { createServicesStore };
