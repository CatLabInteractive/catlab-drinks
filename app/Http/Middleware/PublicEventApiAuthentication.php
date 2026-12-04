<?php
/**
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

namespace App\Http\Middleware;

use App\Models\Event;
use App\Services\OrderTokenSignatureService;
use Closure;
use Illuminate\Http\Request;

/**
 * Class PublicEventApiAuthentication
 * @package App\Http\Middleware
 */
class PublicEventApiAuthentication
{
    const HEADER_KEY = 'X-Event-Token';
    const HEADER_CARD_TOKEN = 'X-Card-Token';
    const HEADER_ORDER_NAME = 'X-Order-Name';
    const HEADER_SIGNATURE = 'X-Signature';
    const HEADER_ENCODING = 'X-Signed-Params-Encoding';
    const ENCODING_URI = 'uri';

    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request $request
     * @param  \Closure $next
     * @return mixed
     */
    public function handle($request, Closure $next)
    {
        if ($this->isValidRequest($request)) {
            return $next($request);
        }

        return response()->json([ 'error' => [ 'message' => 'Authentication failed' ]], 403);
    }

    /**
     * @param Request $request
     * @return bool
     */
    protected function isValidRequest(Request $request)
    {
        // Look for key
        $key = $request->header(self::HEADER_KEY);
        if (!$key) {
            return false;
        }

        $event = Event::getFromOrderToken($key);
        if (!$event) {
            return false;
        }

        // Validate signature if the event has a secret and signed parameters are present
        $secret = $event->getOrderTokenSecret();
        if ($secret) {
            $params = [];
            $cardToken = self::getSignedHeader($request, self::HEADER_CARD_TOKEN);
            $orderName = self::getSignedHeader($request, self::HEADER_ORDER_NAME);

            if ($cardToken) {
                $params['card'] = $cardToken;
            }
            if ($orderName) {
                $params['name'] = $orderName;
            }

            if (OrderTokenSignatureService::hasSignableParams($params)) {
                $signature = $request->header(self::HEADER_SIGNATURE);
                if (!$signature || !OrderTokenSignatureService::verify($secret, $params, $signature)) {
                    return false;
                }
            }
        }

        $request->merge([ 'event' => $event ]);

        return true;
    }

    /**
     * Read a signed header (card token or order name) as the UTF-8 text that was signed.
     *
     * A header can only carry Latin-1 bytes. The client therefore percent-encodes the value
     * and says so with the X-Signed-Params-Encoding header. A client from before that change
     * sends the raw value, which a browser writes as Latin-1 bytes.
     *
     * @param Request $request
     * @param string $header
     * @return string|null
     */
    public static function getSignedHeader(Request $request, string $header): ?string
    {
        $value = $request->header($header);
        if (!is_string($value) || $value === '') {
            return null;
        }

        if ($request->header(self::HEADER_ENCODING) === self::ENCODING_URI) {
            return rawurldecode($value);
        }

        if (!mb_check_encoding($value, 'UTF-8')) {
            return mb_convert_encoding($value, 'UTF-8', 'ISO-8859-1');
        }

        return $value;
    }
}
