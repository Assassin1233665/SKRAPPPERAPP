
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TermsAndConditionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
}

const TermsAndConditionsModal: React.FC<TermsAndConditionsModalProps> = ({
  isOpen,
  onClose,
  onAccept,
}) => {
  const [accepted, setAccepted] = React.useState(false);

  const handleAccept = () => {
    if (accepted) {
      onAccept();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-skrapper-cardBg text-white border-[#2a2a4a] max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Terms and Conditions</DialogTitle>
          <DialogDescription className="text-gray-400">
            Please read and accept our terms and conditions to continue.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[50vh] mt-4 rounded-md border border-[#2a2a4a] p-4">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">1. Service Description</h3>
            <p>
              Skrapper provides lead generation services consisting of extracting publicly available 
              contact information from websites and social media platforms in accordance with their 
              respective terms of service and applicable laws.
            </p>

            <h3 className="font-semibold text-lg">2. Acceptable Use</h3>
            <p>
              Users are prohibited from using Skrapper's services for any illegal purposes, including 
              but not limited to spamming, harassment, or any activity that violates privacy laws, 
              data protection regulations, or other applicable laws in your jurisdiction.
            </p>

            <h3 className="font-semibold text-lg">3. Data Usage</h3>
            <p>
              You agree to comply with all applicable data protection and privacy laws when using 
              contact information obtained through our services. This includes obtaining proper 
              consent before sending marketing communications where required by law.
            </p>

            <h3 className="font-semibold text-lg">4. Payment and Refunds</h3>
            <p>
              All sales are final. Due to the digital nature of our services, refunds are generally 
              not provided. In the case of service unavailability or technical issues preventing 
              delivery, contact support for resolution options.
            </p>

            <h3 className="font-semibold text-lg">5. Credit Expiration</h3>
            <p>
              Credits purchased expire 30 days after activation. Unused credits will be forfeited 
              after the expiration date with no refund provided.
            </p>

            <h3 className="font-semibold text-lg">6. Service Limitations</h3>
            <p>
              While we strive for accuracy, Skrapper cannot guarantee the validity, accuracy, or 
              currency of all contact information provided. Contact data may become outdated as 
              people change positions, companies, or contact details.
            </p>

            <h3 className="font-semibold text-lg">7. Limitation of Liability</h3>
            <p>
              Skrapper is not liable for any direct, indirect, incidental, special, or consequential 
              damages resulting from your use of our services or any failures or interruptions in service.
            </p>

            <h3 className="font-semibold text-lg">8. Service Modifications</h3>
            <p>
              We reserve the right to modify, suspend, or discontinue any part of our service at any time 
              with or without notice.
            </p>

            <h3 className="font-semibold text-lg">9. Governing Law</h3>
            <p>
              These terms are governed by the laws of the jurisdiction where Skrapper is established, 
              without regard to its conflict of law provisions.
            </p>

            <h3 className="font-semibold text-lg">10. Changes to Terms</h3>
            <p>
              Skrapper reserves the right to update or modify these terms at any time. Continued use of 
              our services after such changes constitutes acceptance of the new terms.
            </p>
          </div>
        </ScrollArea>

        <div className="flex items-center space-x-2 mt-4">
          <Checkbox 
            id="terms" 
            checked={accepted} 
            onCheckedChange={(checked) => setAccepted(checked === true)}
            className="border-gray-500 data-[state=checked]:bg-skrapper-accent data-[state=checked]:border-skrapper-accent"
          />
          <label
            htmlFor="terms"
            className="text-sm font-medium leading-none cursor-pointer"
          >
            I have read and agree to the terms and conditions
          </label>
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose} className="border-gray-600">
            Cancel
          </Button>
          <Button 
            onClick={handleAccept} 
            disabled={!accepted}
            className={`bg-skrapper-accent hover:bg-skrapper-accentHover ${
              !accepted ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            Accept and Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TermsAndConditionsModal;
