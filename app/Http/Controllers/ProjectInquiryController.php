<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProjectInquiryRequest;
use App\Jobs\SendProjectInquiryEmails;
use App\Models\ProjectInquiry;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\QueryException;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class ProjectInquiryController extends Controller
{
    public function store(StoreProjectInquiryRequest $request): JsonResponse
    {
        $data = $request->validated();
        $pdfPath = null;

        if (! $this->smtpDeliveryConfigured()) {
            return response()->json([
                'message' => 'The inquiry form is temporarily unavailable. Please try again later.',
            ], 503);
        }

        try {
            $inquiry = ProjectInquiry::query()
                ->where('submission_token', $data['submission_token'])
                ->first();

            if (! $inquiry) {
                $reference = 'KYN-'.strtoupper((string) Str::ulid());
                $pdfPath = "inquiries/{$reference}.pdf";

                $inquiry = DB::transaction(function () use ($data, $reference, $pdfPath): ProjectInquiry {
                    $inquiry = ProjectInquiry::query()->firstOrCreate(
                        ['submission_token' => $data['submission_token']],
                        [
                            'reference' => $reference,
                            'full_name' => $data['full_name'],
                            'email' => $data['email'],
                            'contact_number' => $data['contact_number'] ?? null,
                            'company' => $data['company'] ?? null,
                            'inquiry_type' => $data['inquiry_type'],
                            'service_category' => $data['service_category'],
                            'specific_service' => $data['specific_service'] ?? null,
                            'custom_service' => $data['custom_service'] ?? null,
                            'project_title' => $data['project_title'] ?? null,
                            'requirements' => $data['requirements'] ?? null,
                            'budget' => $data['budget'] ?? null,
                            'timeline' => $data['timeline'] ?? null,
                            'description' => $data['description'],
                            'notification_status' => 'pending',
                        ],
                    );

                    if ($inquiry->wasRecentlyCreated) {
                        $pdf = Pdf::loadView('pdf.project-inquiry', ['inquiry' => $inquiry])
                            ->setPaper('a4');

                        if (! Storage::disk('local')->put($pdfPath, $pdf->output())) {
                            throw new \RuntimeException('The inquiry PDF could not be stored.');
                        }

                        $inquiry->forceFill(['pdf_path' => $pdfPath])->save();
                    }

                    return $inquiry;
                });
            }
        } catch (QueryException $exception) {
            $inquiry = ProjectInquiry::query()
                ->where('submission_token', $data['submission_token'])
                ->first();

            if (! $inquiry) {
                $this->deletePdf($pdfPath);
                $this->logFailure('Project inquiry could not be saved.', $exception);

                return response()->json([
                    'message' => 'We could not save your inquiry. Please try again.',
                ], 500);
            }
        } catch (Throwable $exception) {
            $this->deletePdf($pdfPath);
            $this->logFailure('Project inquiry processing failed.', $exception);

            return response()->json([
                'message' => 'We could not process your inquiry. Please try again.',
            ], 500);
        }

        try {
            $this->queueNotifications($inquiry);
        } catch (Throwable $exception) {
            $inquiry->forceFill(['notification_status' => 'failed'])->save();
            $this->logFailure('Project inquiry notifications could not be queued.', $exception, $inquiry);

            return response()->json([
                'message' => 'Your inquiry was saved, but notifications could not be queued. Please try again.',
            ], 503);
        }

        return response()->json([
            'message' => config('queue.default') === 'sync'
                ? 'Your inquiry was received. Email notifications have been sent.'
                : 'Your inquiry was received. Email notifications are processing.',
        ], 202);
    }

    public function download(ProjectInquiry $inquiry): StreamedResponse
    {
        $disk = $this->localDisk();

        if (! $inquiry->pdf_path || ! $disk->exists($inquiry->pdf_path)) {
            abort(404);
        }

        return $disk->download(
            $inquiry->pdf_path,
            "{$inquiry->reference}.pdf",
            ['Content-Type' => 'application/pdf'],
        );
    }

    private function queueNotifications(ProjectInquiry $inquiry): void
    {
        if (\in_array($inquiry->notification_status, ['queued', 'sent'], true)) {
            return;
        }

        $inquiry->forceFill(['notification_status' => 'queued'])->save();

        SendProjectInquiryEmails::dispatch($inquiry->id);
    }

    private function deletePdf(?string $path): void
    {
        if ($path) {
            Storage::disk('local')->delete($path);
        }
    }

    private function logFailure(string $message, Throwable $exception, ?ProjectInquiry $inquiry = null): void
    {
        Log::error($message, [
            'reference' => $inquiry?->reference,
            'exception' => class_basename($exception),
        ]);
    }

    private function localDisk(): FilesystemAdapter
    {
        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk('local');

        return $disk;
    }

    private function smtpDeliveryConfigured(): bool
    {
        return config('mail.default') === 'smtp'
            && filled(config('mail.mailers.smtp.host'))
            && filled(config('mail.mailers.smtp.username'))
            && filled(config('mail.mailers.smtp.password'))
            && filled(config('mail.from.address'))
            && filled(config('inquiries.notification_address'));
    }
}
