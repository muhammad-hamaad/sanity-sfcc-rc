const Logger = require('dw/system/Logger');
const Site = require('dw/system/Site');

function getPreferences() {
    var customPrefs = Site.getCurrent().getPreferences().getCustom();
    return {
        isEnabled: customPrefs.isSanityIntegrationEnabled || false,
        projectId: customPrefs.sanityProjectId || '',
        sanityApiHostUrl: customPrefs.sanityApiHostUrl || '',
        sanityVersion: customPrefs.sanityVersion || '',
        dataset: customPrefs.sanityDataset || '',
        sanityApiQueryParams: customPrefs.sanityApiQueryParams || '',
        token: customPrefs.sanityBearerToken || '',
        sfccToSanityCategoryAttributeMappings: customPrefs.sfccToSanityCategoryAttributeMappings ? JSON.parse(customPrefs.sfccToSanityCategoryAttributeMappings) : {},
        sfccToSanityProductAttributeMappings: customPrefs.sfccToSanityProductAttributeMappings ? JSON.parse(customPrefs.sfccToSanityProductAttributeMappings) : {},
        siteBaseUrlForImages: customPrefs.siteBaseUrlForImages || '',
        isExternalImage: customPrefs.isExternalImage || false
    };
}

function buildServiceUrl(customPrefs) {
    return `https://${customPrefs.projectId}.${customPrefs.sanityApiHostUrl}/${customPrefs.sanityVersion}/data/mutate/${customPrefs.dataset}?${customPrefs.sanityApiQueryParams}`;
}

function getServiceConfig(documentType) {
    var prefs = getPreferences();
    var attributeMappings = documentType === 'category' ? prefs.sfccToSanityCategoryAttributeMappings : prefs.sfccToSanityProductAttributeMappings;
    return {
        isEnabled: prefs.isEnabled,
        url: buildServiceUrl(prefs),
        documentType: documentType,
        attributeMappings: attributeMappings
    };
}

module.exports = {
    getPreferences: getPreferences,
    getServiceConfig: getServiceConfig
};
