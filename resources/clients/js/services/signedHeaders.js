/*
 * CatLab Drinks - Simple bar automation system
 * Copyright (C) 2019 Thijs Van der Schaeghe
 * CatLab Interactive bvba, Gent, Belgium
 * http://www.catlab.eu/
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License along
 * with this program; if not, write to the Free Software Foundation, Inc.,
 * 51 Franklin Street, Fifth Floor, Boston, MA 02110-1301 USA.
 */

/**
 * Build the HTTP headers for the signed parameters of a remote order URL.
 *
 * A header can only carry Latin-1 characters, so the card token and the name are
 * percent-encoded. X-Signed-Params-Encoding tells the server to decode them.
 * Every request that sends one of these values must use this function, because
 * the server decodes all of them or none of them.
 *
 * @param {{card?: string|null, name?: string|null}} params
 * @returns {Object<string, string>}
 */
export function signedHeaders(params = {}) {
    const headers = {};

    if (params.card) {
        headers['X-Card-Token'] = encodeURIComponent(params.card);
    }
    if (params.name) {
        headers['X-Order-Name'] = encodeURIComponent(params.name);
    }
    if (Object.keys(headers).length > 0) {
        headers['X-Signed-Params-Encoding'] = 'uri';
    }

    return headers;
}
