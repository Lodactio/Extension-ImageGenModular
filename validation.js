import { getRequestHeaders } from '../../../../script.js';
import { getSdRequestBody } from './utils.js';
import { loadSettingOptions } from './loaders.js';

export async function validateAutoUrl() {
    try {
        if (!extension_settings.sd.auto_url) throw new Error('URL is not set.');
        const r = await fetch('/api/sd/ping', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
        if (!r.ok) throw new Error('SD WebUI returned an error.');
        await loadSettingOptions();
        toastr.success('SD WebUI API connected.');
    } catch (error) { toastr.error(`Could not validate SD WebUI API: ${error.message}`); }
}

export async function validateSdcppUrl() {
    try {
        if (!extension_settings.sd.sdcpp_url) throw new Error('URL is not set.');
        const r = await fetch('/api/sd/sdcpp/ping', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ url: extension_settings.sd.sdcpp_url }) });
        if (!r.ok) throw new Error('stable-diffusion.cpp server returned an error.');
        await loadSettingOptions();
        toastr.success('stable-diffusion.cpp server connected.');
    } catch (error) { toastr.error(`Could not validate stable-diffusion.cpp server: ${error.message}`); }
}

export async function validateDrawthingsUrl() {
    try {
        if (!extension_settings.sd.drawthings_url) throw new Error('URL is not set.');
        const r = await fetch('/api/sd/drawthings/ping', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
        if (!r.ok) throw new Error('SD Drawthings returned an error.');
        await loadSettingOptions();
        toastr.success('SD Drawthings API connected.');
    } catch (error) { toastr.error(`Could not validate SD Drawthings API: ${error.message}`); }
}

export async function validateVladUrl() {
    try {
        if (!extension_settings.sd.vlad_url) throw new Error('URL is not set.');
        const r = await fetch('/api/sd/ping', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
        if (!r.ok) throw new Error('SD.Next returned an error.');
        await loadSettingOptions();
        toastr.success('SD.Next API connected.');
    } catch (error) { toastr.error(`Could not validate SD.Next API: ${error.message}`); }
}

export async function validateComfyUrl() {
    try {
        if (!extension_settings.sd.comfy_url) throw new Error('URL is not set.');
        const r = await fetch('/api/sd/comfy/ping', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ url: extension_settings.sd.comfy_url }) });
        if (!r.ok) throw new Error('ComfyUI returned an error.');
        await loadSettingOptions();
        toastr.success('ComfyUI API connected.');
    } catch (error) { toastr.error(`Could not validate ComfyUI API: ${error.message}`); }
}

export async function validateComfyRunPodUrl() {
    try {
        if (!extension_settings.sd.comfy_runpod_url) throw new Error('URL is not set.');
        const r = await fetch('/api/sd/comfyrunpod/ping', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ url: extension_settings.sd.comfy_runpod_url }) });
        if (!r.ok) throw new Error('ComfyUI RunPod returned an error.');
        await loadSettingOptions();
        toastr.success('ComfyUI RunPod API connected.');
    } catch (error) { toastr.error(`Could not validate ComfyUI RunPod API: ${error.message}`); }
}