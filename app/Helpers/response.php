<?php

use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

if (! function_exists('responseOk')) {

    function responseOk(mixed $data = null, string $message = 'Request processed successfully'): JsonResponse
    {
        return response()->json([
            'status' => 200,
            'success' => true,
            'message' => $message,
            'data' => $data,
        ]);
    }
}

if (! function_exists('responseCreated')) {
    /**
     * @param  null  $data
     * @param  null  $message
     */
    function responseCreated($data = null, $message = null): JsonResponse
    {
        $response = [
            'status' => 201,
            'success' => true,
            'message' => $message ?: 'Record created successfully',
        ];
        if ($data) {
            $response['data'] = $data;
        }

        return response()->json($response, 201);
    }
}

if (! function_exists('responseEdited')) {
    /**
     * @param  null  $data
     * @param  null  $message
     */
    function responseEdited($data = null, $message = null, int $statusCode = 200): JsonResponse
    {
        $response = [
            'status' => $statusCode,
            'success' => true,
            'message' => $message ?: 'Record updated successfully',
        ];
        if ($data) {
            $response['data'] = $data;
        }

        return response()->json($response, $statusCode);
    }
}

if (! function_exists('responseDeleted')) {
    /**
     * @param  null  $message
     */
    function responseDeleted(mixed $data = null, $message = null, int $statusCode = 200): JsonResponse
    {
        $response = [
            'status' => $statusCode,
            'success' => $statusCode == 200,
            'message' => $message ?: 'Record deleted successfully',
        ];
        if ($data) {
            $response['data'] = $data;
        }

        return response()->json($response, $statusCode);
    }
}

if (! function_exists('responsePatched')) {

    function responsePatched(mixed $data = null): JsonResponse
    {
        $response = [
            'status' => 200,
            'success' => true,
            'message' => 'Record patched successfully',
        ];
        if ($data) {
            $response['data'] = $data;
        }

        return response()->json($response);
    }
}

if (! function_exists('responseTrashed')) {

    function responseTrashed(): JsonResponse
    {
        $response = [
            'status' => 204,
            'success' => true,
            'message' => 'Record trashed successfully',
        ];

        return response()->json($response);
    }
}

if (! function_exists('responseRestored')) {

    function responseRestored(): JsonResponse
    {
        $response = [
            'status' => 200,
            'success' => true,
            'message' => 'Record restored successfully',
        ];

        return response()->json($response);
    }
}

if (! function_exists('responseCantProcess')) {

    function responseCantProcess(?Throwable $t = null, ?string $message = null): JsonResponse
    {
        $response = [
            'status' => $t ? $t->getCode() : 0,
            'success' => false,
            'message' => $message ?? ((config('app.debug') && $t)
                    ? $t->getMessage().'. Location : '.$t->getFile().' at line : '.$t->getLine()
                    : 'Cannot process request'),
        ];

        return response()->json($response, 400);
    }
}

if (! function_exists('responseUnauthorized')) {

    function responseUnauthorized(string $message = 'Unauthorized', int $status = 403): JsonResponse
    {
        $response = [
            'status' => $status,
            'success' => false,
            'message' => $message,
        ];

        return response()->json($response, $status);
    }
}

if (! function_exists('responseContactAdmin')) {

    function responseContactAdmin($message): JsonResponse
    {
        $response = [
            'status' => 400,
            'success' => false,
            'message' => $message,
        ];

        return response()->json($response, 400);
    }
}

if (! function_exists('responseNotFound')) {

    function responseNotFound(string $message = 'Not Found!'): JsonResponse
    {
        $response = [
            'status' => 404,
            'success' => false,
            'message' => $message,
        ];

        return response()->json($response, 404);
    }
}

if (! function_exists('responseDefault')) {

    function responseDefault(mixed $data = null, mixed $config = null, mixed $paginationConfig = [], string $message = 'Request processed successfully', bool $success = true): JsonResponse
    {
        $response = [
            'success' => $success,
            'message' => $message,
        ];

        if ($data || $data == []) {
            $response['data'] = $data;
        }

        if (! empty($config)) {
            $response['config'] = $config;
        }
        if ($paginationConfig) {
            foreach ($paginationConfig as $key => $paginationItem) {
                $response[$key] = $paginationItem;
            }
        }

        return response()->json($response, 200, [
            'Charset' => 'utf-8',
            'Content-Type' => 'application/json; charset=UTF-8',
        ]);
    }
}

if (! function_exists('responseError')) {
    function responseError(Throwable $exception, ?string $message = null): JsonResponse
    {
        $code = $exception instanceof HttpExceptionInterface
            ? $exception->getStatusCode() : $exception->getCode();

        $code = isset(Response::$statusTexts[$code]) ? $code : 400;

        return response()->json([
            'status' => $code,
            'success' => false,
            'message' => $message ?: $exception->getMessage() ?: 'Cannot process request',
        ], $code);
    }
}
