/*
 * errors.js — numeric error codes shared by the view, the protocol and tools.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { isUndefined } from '../utilities.js';
export const ERROR_CODES = {
	parse: -32700,
	invalidRequest: -32600,
	methodNotFound: -32601,
	invalidParams: -32602,
	internal: -32603,
	unauthorized: -32000,
	notFound: -32001,
};
/**
 * Build a thrown error object. `data` is copied when it was passed, including null.
 * @param {number} code - Numeric code.
 * @param {string} message - Human-readable message.
 * @param {*} [data] - Optional structured detail.
 * @returns {{code: number, message: string, data?: *}} The error object.
 */
export function makeError(code, message, data) {
	const error = {
		code,
		message,
	};
	if (!isUndefined(data)) {
		error.data = data;
	}
	return error;
}
/**
 * Address no longer matches the live tree.
 * @param {string} address - The address that missed.
 * @returns {{code: number, message: string}} notFound error.
 */
export function notFound(address) {
	return makeError(ERROR_CODES.notFound, `${address} not found — call map again`);
}
/**
 * Arguments the caller sent cannot be used.
 * @param {string} message - What is wrong with the arguments.
 * @returns {{code: number, message: string}} invalidParams error.
 */
export function invalidParams(message) {
	return makeError(ERROR_CODES.invalidParams, message);
}
